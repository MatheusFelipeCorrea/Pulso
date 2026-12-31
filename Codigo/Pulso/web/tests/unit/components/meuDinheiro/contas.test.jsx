import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { BudgetCategorias, separarCategorias } from '@/components/features/budget/BudgetCategorias.jsx'
import { BudgetResumo, calcularRitmo } from '@/components/features/budget/BudgetResumo.jsx'
import { falarVariacao } from '@/components/features/reports/falas.js'
import { falarDiferenca } from '@/components/features/transport/VtHistorico.jsx'
import { contarPassagens } from '@/components/features/transport/VtPassagens.jsx'
import { montarSemana } from '@/components/features/transport/VtSemana.jsx'
import { Colunas, Traco } from '@/components/tela/Graficos.jsx'

// PULSO-FEAT-263: as contas que cada tela de "Meu dinheiro" faz antes de falar com a pessoa.
const texto = (s) => s.replace(/\u00a0/g, ' ')

describe('Orçamento', () => {
  const hoje = new Date(2026, 5, 15)

  it('diz quanto dá pra gastar por dia, contando hoje', () => {
    const r = calcularRitmo({ total: 3000, gasto: 1400, periodo: '2026-06', hoje })
    expect(r).toMatchObject({ parteDoMes: 50, diferenca: -100, faltam: 16, folgaPorDia: 100 })
  })

  it('não inventa folga quando já passou, nem ritmo fora do mês atual', () => {
    expect(calcularRitmo({ total: 100, gasto: 150, periodo: '2026-06', hoje }).folgaPorDia).toBe(0)
    expect(calcularRitmo({ total: 100, gasto: 50, periodo: '2026-05', hoje })).toBeNull()
    expect(calcularRitmo({ total: 0, gasto: 50, periodo: '2026-06', hoje })).toBeNull()
  })

  const cat = (id, status, restanteValor, percentualUsado) => ({
    categoriaId: id,
    categoriaNome: id,
    status,
    restanteValor,
    percentualUsado,
    gastoValor: 10,
    limiteValor: 20,
  })

  it('põe na frente quem passou mais em reais', () => {
    const { deOlho, tranquilas } = separarCategorias([
      cat('Casa', 'ok', '100', 20),
      cat('Lazer', 'alerta', '10', 85),
      cat('Mercado', 'estourado', '-50', 150),
      cat('Pet', 'estourado', '-5', 900),
    ])
    expect(deOlho.map((c) => c.categoriaId)).toEqual(['Mercado', 'Pet', 'Lazer'])
    expect(tranquilas.map((c) => c.categoriaId)).toEqual(['Casa'])
  })

  it('tocar na categoria abre o limite dela, com ou sem limite', async () => {
    const abrir = vi.fn()
    render(
      <BudgetCategorias
        categorias={[cat('Casa', 'ok', '100', 20)]}
        semLimite={[{ id: 'pet', nome: 'Pet' }]}
        onAbrir={abrir}
      />
    )
    await userEvent.click(screen.getByRole('button', { name: /Casa.*mudar limite/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Definir limite de Pet' }))
    expect(abrir.mock.calls).toEqual([['Casa'], ['pet']])
  })

  it('avisa quando os limites passam da renda e quando falta a renda', () => {
    const resumo = {
      orcamentoTotal: 5000,
      gastoTotal: 100,
      restanteTotal: 4900,
      percentualUsado: 2,
      orcamentoExcedeRenda: true,
    }
    const { rerender } = render(
      <MemoryRouter>
        <BudgetResumo resumo={resumo} renda={4000} periodo="2020-01" />
      </MemoryRouter>
    )
    expect(screen.getByRole('status')).toHaveTextContent(/mais que a sua renda/)
    rerender(
      <MemoryRouter>
        <BudgetResumo resumo={{ ...resumo, orcamentoExcedeRenda: false }} periodo="2020-01" />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Conta sua renda' })).toHaveAttribute('href', '/settings/receitas')
  })
})

describe('Vale-Transporte', () => {
  it('conta só passagem inteira', () => {
    expect(contarPassagens({ valorPadraoPassagem: '5.80', saldoRestante: '17.40', passagensUsadas: 3 })).toMatchObject({
      sobram: 3,
      usadas: 3,
    })
    expect(contarPassagens({ valorPadraoPassagem: 5, saldoRestante: 9.99 }).sobram).toBe(1)
  })

  it('saldo negativo não vira passagem e sem preço não dá pra contar', () => {
    expect(contarPassagens({ valorPadraoPassagem: 5, saldoRestante: -10 }).sobram).toBe(0)
    expect(contarPassagens({ saldoRestante: 50 }).sobram).toBeNull()
  })

  it('monta de segunda a domingo e soma os usos do mesmo dia', () => {
    const semana = montarSemana(
      [
        { data: '2026-06-15T12:00:00', quantidade: 2 },
        { data: '2026-06-15T18:00:00', quantidade: 1 },
        { data: '2026-06-07T12:00:00', quantidade: 9 },
      ],
      new Date(2026, 5, 17, 10)
    )
    expect(semana).toHaveLength(7)
    expect(semana[0].data.getDay()).toBe(1)
    expect(semana.map((d) => d.passagens)).toEqual([3, 0, 0, 0, 0, 0, 0])
    expect(semana[2].hoje).toBe(true)
    expect(semana[3].futuro).toBe(true)
  })

  it('no domingo a semana ainda é a que está acabando', () => {
    expect(montarSemana([], new Date(2026, 5, 21, 10))[0].data.getDate()).toBe(15)
  })

  it('fala a diferença da venda', () => {
    expect(texto(falarDiferenca('2.5'))).toBe('R$ 2,50 a mais')
    expect(texto(falarDiferenca(-2.5))).toBe('R$ 2,50 a menos')
    expect(falarDiferenca(0)).toBe('mesmo valor')
  })
})

describe('Relatórios e gráficos', () => {
  it('fala a variação e assume quando não tem com o que comparar', () => {
    expect(falarVariacao({ atual: 10, variacaoPercentual: 12.5 }, { anterior: 'Maio' })).toBe(
      '12,5% a mais que em Maio'
    )
    expect(falarVariacao({ atual: 10, variacaoPercentual: null }, { anterior: 'Maio' })).toBe('Não tinha nada em Maio')
    expect(texto(falarVariacao({ variacaoValor: '-20' }, { emReais: true, anterior: 'Maio' }))).toBe(
      'R$ 20,00 pior que em Maio'
    )
  })

  it('valor negativo desce da linha do zero', () => {
    const itens = [
      { id: 'a', nome: 'jan', fala: 'Janeiro: 100', barras: [{ valor: 100, cor: 'green' }] },
      { id: 'b', nome: 'fev', fala: 'Fevereiro: -100', barras: [{ valor: -100, cor: 'red' }] },
    ]
    const { container } = render(<Colunas itens={itens} rotulo="Saldo" />)
    const area = screen.getByRole('group', { name: /Saldo.*Janeiro: 100; Fevereiro: -100/ })
    expect(area.style.getPropertyValue('--zero')).toBe('50%')
    const [cima, baixo] = container.querySelectorAll('.colunas__barras i')
    expect(cima.style.bottom).not.toBe('')
    expect(baixo.style.top).toBe('var(--zero)')
  })

  it('as setas param nas pontas e Esc volta para o último', async () => {
    const pontos = [1, 2, 3].map((n) => ({ id: n, valor: n, fala: `Ponto ${n}` }))
    const { container } = render(<Traco pontos={pontos} rotulo="Nota" />)
    const fala = within(container.querySelector('.traco')).getByText('Ponto 3')
    screen.getByRole('group').focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(fala).toHaveTextContent('Ponto 1')
    await userEvent.keyboard('{Escape}')
    expect(fala).toHaveTextContent('Ponto 3')
  })
})
