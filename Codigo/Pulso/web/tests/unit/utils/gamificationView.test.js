import { describe, expect, it } from 'vitest'
import {
  agruparPorCategoria,
  contadoresPorCategoria,
  desbloqueadasRecentes,
  filtrarConquistas,
  formatarData,
  formatarDataHora,
  miniaturasDoResumo,
  percentual,
  proximasConquistas,
  subtituloDaConquista,
} from '@/utils/gamification/achievementsView.js'
import {
  nomeDoMes,
  situacaoDoDesafio,
  textoDeDiasRestantes,
  textoDoProgresso,
} from '@/utils/gamification/challengeFormat.js'
import { CATALOGO, RESUMO } from '../../mocks/gamificationFixtures.js'

describe('achievementsView', () => {
  it('percentual limita entre 0 e 100 e tolera progresso nulo', () => {
    expect(percentual({ atual: 3, alvo: 6 })).toBe(50)
    expect(percentual({ atual: 9, alvo: 6 })).toBe(100)
    expect(percentual(null)).toBe(0)
  })

  it('recentes: mais novas primeiro; próximas: maior progresso primeiro', () => {
    expect(desbloqueadasRecentes(CATALOGO).map((c) => c.codigo)).toEqual(['META_2', 'PRIMEIRA_TRANSACAO'])
    expect(proximasConquistas(CATALOGO).map((c) => c.codigo)).toEqual(['SEQUENCIA_7', 'META_1'])
  })

  it('miniaturas completam as desbloqueadas com as bloqueadas mais próximas, respeitando o limite', () => {
    expect(miniaturasDoResumo(CATALOGO, 3).map((c) => c.codigo)).toEqual([
      'META_2',
      'PRIMEIRA_TRANSACAO',
      'SEQUENCIA_7',
    ])
  })

  it('filtra por status, categoria, raridade e busca sem acento', () => {
    expect(filtrarConquistas(CATALOGO, { status: 'DESBLOQUEADAS' })).toHaveLength(2)
    expect(filtrarConquistas(CATALOGO, { status: 'BLOQUEADAS', categoria: 'METAS' })).toHaveLength(1)
    expect(filtrarConquistas(CATALOGO, { raridade: 'RARA' })).toHaveLength(2)
    expect(filtrarConquistas(CATALOGO, { busca: 'SEQUENCIA' }).map((c) => c.codigo)).toEqual(['SEQUENCIA_7'])
    expect(filtrarConquistas(CATALOGO)).toHaveLength(4)
  })

  it('agrupa por categoria na ordem do catálogo e conta sobre o catálogo inteiro', () => {
    expect(agruparPorCategoria(CATALOGO).map((g) => g.categoria)).toEqual(['PRIMEIROS_PASSOS', 'CONSTANCIA', 'METAS'])
    const metas = contadoresPorCategoria(CATALOGO).find((c) => c.categoria === 'METAS')
    expect(metas).toMatchObject({ total: 2, desbloqueadas: 1 })
  })

  it('formata datas no horário de Brasília', () => {
    expect(formatarData('2026-12-24T01:00:00Z')).toBe('23/12/2026')
    expect(formatarDataHora('2026-12-24T14:30:00Z')).toBe('24/12 às 11:30')
    expect(formatarData(null)).toBe('')
    expect(formatarDataHora(null)).toBe('')
  })

  it('subtítulo do cartão: data, progresso ou bloqueada', () => {
    expect(subtituloDaConquista(CATALOGO[0])).toBe('Desbloqueada em 20/12/2026')
    expect(subtituloDaConquista(CATALOGO[1])).toBe('3 de 7')
    expect(subtituloDaConquista({ desbloqueada: false, progresso: null })).toBe('Bloqueada')
  })
})

describe('challengeFormat', () => {
  it('nome do mês e dias restantes', () => {
    expect(nomeDoMes(12)).toBe('Dezembro')
    expect(nomeDoMes(13)).toBe('')
    expect(textoDeDiasRestantes(0)).toBe('Último dia')
    expect(textoDeDiasRestantes(1)).toBe('1 dia restante')
    expect(textoDeDiasRestantes(5)).toBe('5 dias restantes')
  })

  it('texto do progresso por unidade', () => {
    const d = RESUMO.desafio
    expect(textoDoProgresso({ ...d, unidade: 'DIAS', atual: 1, alvo: 1 })).toBe('1 de 1 dia')
    expect(textoDoProgresso({ ...d, unidade: 'PERCENT', atual: 12.5, alvo: 20 })).toBe('12,5% de 20%')
    expect(textoDoProgresso({ ...d, unidade: 'QUIZZES', atual: 2, alvo: 10 })).toBe('2 de 10 quizzes')
    expect(textoDoProgresso({ ...d, unidade: 'ORCAMENTOS', atual: 1, alvo: 3 })).toBe('1 de 3 orçamentos')
    expect(textoDoProgresso({ ...d, unidade: 'PARCELAS', atual: 1, alvo: 2 })).toBe('1 de 2 parcelas')
    expect(textoDoProgresso({ ...d, unidade: 'OUTRA', atual: 1, alvo: 2 })).toBe('1 de 2')
  })

  it('situação do desafio', () => {
    expect(situacaoDoDesafio({ situacao: 'CONCLUIDO' }).tom).toBe('success')
    expect(situacaoDoDesafio({ situacao: 'CUMPRINDO' }).tom).toBe('success')
    expect(situacaoDoDesafio({ situacao: 'PERDIDO' }).tom).toBe('danger')
    expect(situacaoDoDesafio({ situacao: 'NAO_CONCLUIDO' }).tom).toBe('neutral')
    expect(situacaoDoDesafio({ situacao: 'NO_CAMINHO' })).toBeNull()
  })
})
