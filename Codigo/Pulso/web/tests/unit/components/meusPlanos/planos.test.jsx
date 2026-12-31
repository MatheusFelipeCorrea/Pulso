import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { atalhosDeAporte, GoalContributionModal } from '@/components/features/goals/GoalContributionModal.jsx'
import { montarLinhaDoTempo } from '@/components/features/goals/GoalsDestaque.jsx'
import { faltaNoVinculo, semVinculo, vinculoParaApi } from '@/components/features/goals/VincularMeta.jsx'
import { desenhoDoItem, falarQuando, montarFila } from '@/components/features/purchase-planning/fila.js'
import { PurchaseItemCard } from '@/components/features/purchase-planning/PurchaseItemCard.jsx'
import { falarFalta, separarViagens } from '@/components/features/trips/falasDaViagem.js'
import { TripCambio } from '@/components/features/trips/TripCambio.jsx'
import * as moedaService from '@/services/moedaService.js'
import { converter, formatarCotacao, posicaoNoPeriodo } from '@/utils/cambio.js'
import { capitalizeNomeItem } from '@/utils/purchasePlanningUtils.js'

// PULSO-FEAT-264: Metas, Planejar compra e Viagens
vi.mock('@/services/moedaService.js', () => ({ listarCotacoes: vi.fn(), obterHistorico: vi.fn() }))

const hoje = new Date(2026, 11, 31, 10)
const meta = (campos) => ({
  id: 'm',
  nome: 'Viagem',
  status: 'ATIVA',
  valorAlvo: '1000',
  valorAtual: '250',
  prazo: '2027-06-30T15:00:00.000Z',
  ...campos,
})

describe('Metas', () => {
  it('linha do tempo: só ativas com prazo pela frente, da mais perto para a mais longe', () => {
    const linha = montarLinhaDoTempo(
      [
        meta({ id: 'longe', prazo: '2027-12-31T15:00:00.000Z' }),
        meta({ id: 'perto', prazo: '2027-06-30T15:00:00.000Z' }),
        meta({ id: 'venceu', prazo: '2026-01-01T15:00:00.000Z' }),
        meta({ id: 'pausada', status: 'PAUSADA' }),
        meta({ id: 'sem', prazo: null }),
      ],
      hoje
    )
    expect(linha.map((l) => l.meta.id)).toEqual(['perto', 'longe'])
    expect(linha[1]).toMatchObject({ posicao: 100, parte: 25 })
    expect(linha[0].posicao).toBeGreaterThan(45)
    expect(linha[0].posicao).toBeLessThan(55)
  })

  it('valores prontos nunca passam do que falta nem se repetem', () => {
    const nomes = (m) => atalhosDeAporte(m).map((a) => a.nome)
    expect(nomes(meta({ valorMensalSugerido: '125', aportes: [{ valor: '50' }] }))).toEqual([
      'Pra chegar no prazo',
      'Igual ao último',
      'Completar',
    ])
    expect(nomes(meta({ valorAtual: '990', valorMensalSugerido: '10', aportes: [{ valor: '500' }] }))).toEqual([
      'Pra chegar no prazo',
    ])
    expect(nomes(meta({ valorAtual: '1000' }))).toEqual([])
  })

  it('não deixa guardar mais do que falta', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<GoalContributionModal open meta={meta()} onSubmit={onSubmit} onClose={vi.fn()} />)
    const campo = screen.getByLabelText('Quanto vai guardar')
    await userEvent.type(campo, '80000')
    expect(screen.getByText(/Faltam só R\$\s?750,00/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: /Completar/ }))
    expect(screen.getByText('você chega lá')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^Guardar R\$/ }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ valor: 750, data: expect.any(String) }))
  })

  it('vínculo: exige escolher, e a meta nova exige valor e prazo', () => {
    expect(faltaNoVinculo(semVinculo())).toMatch(/Escolhe uma meta/)
    expect(faltaNoVinculo({ ...semVinculo('', 0), metaId: 'nova' })).toMatch(/quanto/)
    expect(faltaNoVinculo({ ...semVinculo('', 10), metaId: 'nova' })).toMatch(/até quando/i)
    expect(vinculoParaApi({ metaId: 'm1', nova: {} })).toEqual({ metaId: 'm1' })
    const prazo = new Date(2028, 0, 1)
    expect(
      vinculoParaApi({ metaId: 'nova', nova: { nome: ' ', valorAlvo: 10, prazo } }, 'Comprar: Bike').criarMeta
    ).toMatchObject({
      nome: 'Comprar: Bike',
      valorAlvo: 10,
      tipo: expect.any(String),
    })
  })
})

describe('Planejar compra', () => {
  const item = (id, valorEstimado, campos) => ({ id, nome: id, valorEstimado, simulacoes: [], ...campos })

  it('a fila soma um desejo depois do outro e desconta o que a meta já tem', () => {
    const fila = montarFila(
      [item('a', '300'), item('b', '250', { meta: { valorAtual: '50' } }), item('c', '100')],
      200,
      hoje
    )
    expect(fila.map((f) => f.daqui)).toEqual([2, 3, 3])
    expect(fila[0].mes.getMonth()).toBe(1)
    expect(falarQuando(fila[0], hoje)).toBe('Cabe em fevereiro')
  })

  it('sem sobra não promete mês, e o que já foi juntado aparece como pronto', () => {
    expect(falarQuando(montarFila([item('a', '300')], 0, hoje)[0], hoje)).toBe('Sem sobra pra prever')
    expect(falarQuando(montarFila([item('a', '300', { meta: { valorAtual: '300' } })], 0, hoje)[0], hoje)).toBe(
      'Já dá pra comprar'
    )
    expect(falarQuando(montarFila([item('a', '2600')], 200, hoje)[0], hoje)).toBe('Cabe em janeiro de 2028')
  })

  it('acha o desenho pelo nome e, na falta, pelo tipo', () => {
    expect(desenhoDoItem({ nome: 'Sofá retrátil' })).toBe('sofa')
    expect(desenhoDoItem({ nome: 'XPTO', categoria: 'VEICULO' })).toBe('carro')
    expect(desenhoDoItem({ nome: 'XPTO' })).toBe('caixa')
  })

  it('não estraga nome que já começa do jeito certo', () => {
    expect(capitalizeNomeItem('iPhone 15')).toBe('iPhone 15')
    expect(capitalizeNomeItem('bicicleta')).toBe('Bicicleta')
  })

  it('parcela maior que a sobra nunca aparece como boa, e link estranho não vira link', () => {
    render(
      <ul>
        <PurchaseItemCard
          item={item('TV', '1000', {
            linkProduto: 'javascript:alert(1)',
            simulacoes: [{ parcelas: 2, parcela: '500', percentual: 5, nivel: 'saudavel' }],
          })}
          sobraMensal={100}
        />
      </ul>
    )
    const linha = within(screen.getByRole('list', { name: 'Parcelando TV' })).getByRole('listitem')
    expect(linha).not.toHaveAttribute('data-bom')
    expect(linha).toHaveTextContent('mais do que costuma sobrar')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('Viagens', () => {
  beforeEach(() => {
    moedaService.listarCotacoes.mockResolvedValue({ cotacoes: [] })
    moedaService.obterHistorico.mockResolvedValue({
      pontos: [
        { date: '2026-12-01', bid: '5' },
        { date: '2026-12-02', bid: '5.5' },
      ],
      resumo: { atual: '5.05', minima: '5', maxima: '5.5', variacao: '1' },
    })
  })

  it('separa as que vêm das que passaram', () => {
    const v = (id, dataPrevista) => ({ id, dataPrevista })
    const { frente, fui } = separarViagens(
      [
        v('longe', '2027-05-01T15:00:00Z'),
        v('velha', '2025-01-01T15:00:00Z'),
        v('hoje', '2026-12-31T15:00:00Z'),
        v('sem', null),
        v('nova', '2026-12-01T15:00:00Z'),
      ],
      hoje
    )
    expect(frente.map((x) => x.id)).toEqual(['hoje', 'longe', 'sem'])
    expect(fui.map((x) => x.id)).toEqual(['nova', 'velha'])
    expect([falarFalta(0), falarFalta(1), falarFalta(9), falarFalta(-1)]).toEqual([
      'É hoje!',
      'É amanhã',
      'Faltam 9 dias',
      'Já fui',
    ])
  })

  it('converte passando por reais e não inventa sem cotação', () => {
    const c = { USD: { bid: 5 }, EUR: { bid: 6 } }
    expect(converter(100, 'BRL', 'USD', c)).toBe(20)
    expect(converter(10, 'EUR', 'USD', c)).toBe(12)
    expect(converter(10, 'BRL', 'CLP', c)).toBeNull()
    expect(converter(10, 'BRL', 'CLP', { CLP: { bid: 0 } })).toBeNull()
  })

  it('moeda barata não aparece como zero', () => {
    expect(formatarCotacao(0.0058)).toMatch(/0,0058/)
    expect(formatarCotacao(5.4)).toMatch(/5,40/)
    expect(formatarCotacao(undefined)).toBe('—')
    expect(posicaoNoPeriodo({ atual: 5, minima: 5, maxima: 5 })).toBeNull()
    expect(posicaoNoPeriodo({ atual: 6, minima: 5, maxima: 7 })).toBe(50)
  })

  it('casa de câmbio: converte, inverte e diz se tá barato', async () => {
    render(
      <TripCambio
        catalog={[
          { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' },
          { code: 'USD', name: 'Dólar Americano', symbol: 'US$' },
        ]}
        favoritas={[{ code: 'USD', bid: 5 }]}
      />
    )
    expect(screen.getByText('US$ 200,00')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Inverter moedas' }))
    expect(screen.getByText('R$ 5.000,00')).toBeInTheDocument()
    expect(await screen.findByText('Tá barato pra trocar')).toBeInTheDocument()
    expect(moedaService.listarCotacoes).not.toHaveBeenCalled()
  })

  it('sem cotação avisa em vez de mostrar zero', async () => {
    moedaService.listarCotacoes.mockRejectedValue(new Error('502'))
    render(<TripCambio catalog={[]} />)
    expect(await screen.findByText('Sem cotação')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
