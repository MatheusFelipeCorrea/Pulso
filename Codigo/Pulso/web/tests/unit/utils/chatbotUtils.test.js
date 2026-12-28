import { describe, expect, it } from 'vitest'
import {
  agruparConversas,
  idDoUltimoLoteDesfazivel,
  mensagemDeErro,
  podeDesfazer,
  previasPendentes,
  resumoDaAcao,
  validarFoto,
} from '@/utils/chatbotUtils.js'

// PULSO-FEAT-108/109/113/114: funções puras do assistente.
const agora = new Date(2026, 11, 24, 15, 0, 0)
const dia = (dias, hora = 10) => new Date(2026, 11, 24 - dias, hora, 0, 0).toISOString()

describe('chatbotUtils', () => {
  describe('agruparConversas', () => {
    it('separa em Hoje, Ontem, Últimos 7 dias e Mais antigas, sem grupos vazios', () => {
      const grupos = agruparConversas(
        [
          { id: 'a', atualizadoEm: dia(0) },
          { id: 'b', atualizadoEm: dia(1) },
          { id: 'c', atualizadoEm: dia(5) },
          { id: 'd', atualizadoEm: dia(20) },
        ],
        agora
      )
      expect(grupos.map((g) => [g.rotulo, g.itens.map((i) => i.id)])).toEqual([
        ['Hoje', ['a']],
        ['Ontem', ['b']],
        ['Últimos 7 dias', ['c']],
        ['Mais antigas', ['d']],
      ])
      expect(agruparConversas([{ id: 'a', atualizadoEm: dia(0) }], agora)).toHaveLength(1)
      expect(agruparConversas([], agora)).toEqual([])
    })
  })

  describe('lotes', () => {
    const lote = (confirmadoEm, extra = {}) => ({
      confirmadoEm,
      expiraEm: new Date(new Date(confirmadoEm).getTime() + 24 * 3600 * 1000).toISOString(),
      desfeito: false,
      ...extra,
    })

    it('podeDesfazer: só com lote ativo e dentro do prazo', () => {
      expect(podeDesfazer({ lote: lote(dia(0, 12)) }, agora)).toBe(true)
      expect(podeDesfazer({ lote: lote(dia(0, 12), { desfeito: true }) }, agora)).toBe(false)
      expect(podeDesfazer({ lote: lote(dia(3)) }, agora)).toBe(false)
      expect(podeDesfazer({}, agora)).toBe(false)
      expect(podeDesfazer(null, agora)).toBe(false)
    })

    it('idDoUltimoLoteDesfazivel escolhe a mensagem de lote mais recente', () => {
      const mensagens = [
        { id: 'm1', papel: 'assistant', metadados: { lote: lote(dia(0, 9)) } },
        { id: 'm2', papel: 'assistant', metadados: { lote: lote(dia(0, 13)) } },
        { id: 'm3', papel: 'assistant', metadados: { lote: lote(dia(0, 14), { desfeito: true }) } },
        { id: 'm4', papel: 'user', metadados: null },
      ]
      expect(idDoUltimoLoteDesfazivel(mensagens, agora)).toBe('m2')
      expect(idDoUltimoLoteDesfazivel([], agora)).toBeNull()
    })

    it('previasPendentes filtra por status', () => {
      const metadados = { previas: [{ id: 'p1', status: 'PENDENTE' }, { id: 'p2', status: 'CONFIRMADA' }] }
      expect(previasPendentes(metadados).map((p) => p.id)).toEqual(['p1'])
      expect(previasPendentes(null)).toEqual([])
    })
  })

  describe('resumoDaAcao', () => {
    const formatar = (n) => `R$ ${n}`
    it('aporte e lembrete', () => {
      expect(resumoDaAcao({ tipo: 'APORTE', valor: 200, metaNome: 'Viagem' }, formatar)).toBe('Guardar R$ 200 na meta "Viagem"')
      expect(resumoDaAcao({ tipo: 'LEMBRETE', titulo: 'Luz', dataVencimento: '2026-12-30', valor: 120 }, formatar)).toBe(
        'Lembrete "Luz" para 30/12/2026 (R$ 120)'
      )
      expect(resumoDaAcao({ tipo: 'LEMBRETE', titulo: 'Luz', dataVencimento: '2026-12-30', valor: null }, formatar)).toBe(
        'Lembrete "Luz" para 30/12/2026'
      )
      expect(resumoDaAcao(null, formatar)).toBe('')
    })
  })

  describe('validarFoto', () => {
    it('aceita JPG/PNG/WEBP até 5 MB e recusa o resto', () => {
      expect(validarFoto({ type: 'image/png', size: 1000 })).toBeNull()
      expect(validarFoto({ type: 'image/webp', size: 5 * 1024 * 1024 })).toBeNull()
      expect(validarFoto({ type: 'application/pdf', size: 1000 })).toMatch(/Formato inválido/)
      expect(validarFoto({ type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 })).toMatch(/5 MB/)
      expect(validarFoto(null)).toMatch(/Selecione/)
    })
  })

  describe('mensagemDeErro', () => {
    it('429, mensagem da API e padrão', () => {
      expect(mensagemDeErro({ response: { status: 429 } }, 'x')).toMatch(/Aguarde um minuto/)
      expect(mensagemDeErro({ response: { status: 400, data: { message: 'Ruim' } } }, 'x')).toBe('Ruim')
      expect(mensagemDeErro(new Error('rede'), 'Padrão')).toBe('Padrão')
    })

    it('prefere a mensagem da API no 429', () => {
      const limite = { response: { status: 429, data: { message: 'Limite de fotos atingido.' } } }
      expect(mensagemDeErro(limite, 'x')).toBe('Limite de fotos atingido.')
      expect(mensagemDeErro({ response: { status: 429, data: { message: '' } } }, 'x')).toMatch(/Aguarde um minuto/)
    })
  })
})
