import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { addDays } from 'date-fns'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ExpenseSplitFormModal } from '@/components/features/expense-split/ExpenseSplitFormModal.jsx'
import { DebtCard } from '@/components/features/debts/DebtCard.jsx'
import { DebtFormModal } from '@/components/features/debts/DebtFormModal.jsx'
import { DebtPaymentModal } from '@/components/features/debts/DebtPaymentModal.jsx'
import { DebtResumo, prazosPelaFrente } from '@/components/features/debts/DebtResumo.jsx'
import { ChangeGroupImageModal } from '@/components/features/groups/ChangeGroupImageModal.jsx'
import { CreateGroupGoalsModal } from '@/components/features/groups/CreateGroupGoalsModal.jsx'
import { GroupCard } from '@/components/features/groups/GroupCard.jsx'
import { GroupConversa } from '@/components/features/groups/detail/GroupConversa.jsx'
import { potesDaMeta } from '@/components/features/groups/detail/GroupDinheiro.jsx'
import { GroupPessoas } from '@/components/features/groups/detail/GroupPessoas.jsx'
import { TripTransporte } from '@/components/features/trips/TripQuadros.jsx'
import { cenaDoDestino } from '@/components/features/trips/usePaisagem.js'
import { encurtar } from '@/components/tela/Fluxo.jsx'
import GroupsPage from '@/pages/GroupsPage.jsx'
import * as grupoService from '@/services/grupoService.js'
import { pessoasConhecidas, quemDevePraQuem } from '@/utils/expenseSplitUtils.js'

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}))
vi.mock('@/services/grupoService.js', () => ({
  listarGrupos: vi.fn(),
  criarGrupo: vi.fn(),
  enviarImagemGrupo: vi.fn(),
  buscarGrupo: vi.fn(),
}))

const digitar = (rotulo, valor) => fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } })
const tocar = (nome) => fireEvent.click(screen.getByRole('button', { name: nome }))

describe('Dividir despesas', () => {
  const eu = (extra = {}) => ({ id: 'e', nome: 'Você', valor: '30', ehOrganizador: true, ...extra })
  const divisoes = [
    {
      participantes: [
        eu({ pagouAConta: true, status: 'PAGO' }),
        { id: 'a', nome: 'Ana', valor: '30', status: 'PENDENTE' },
        { id: 'b', nome: 'Bruno', valor: '30', status: 'PAGO' },
      ],
    },
    {
      participantes: [
        eu({ status: 'PENDENTE' }),
        { id: 'b', nome: 'Bruno', valor: '30', pagouAConta: true, status: 'PAGO' },
        { id: 'a', nome: ' ana ', valor: '30', status: 'PENDENTE' },
      ],
    },
  ]

  it('soma quem te deve e pra quem você deve, sem contar o que é entre os outros', () => {
    expect(quemDevePraQuem(divisoes)).toEqual({
      vem: [{ nome: 'Ana', valor: 30 }],
      sai: [{ nome: 'Bruno', valor: 30 }],
    })
    expect(pessoasConhecidas(divisoes)).toEqual(['Ana', 'Bruno'])
  })

  it('junta quem sobra no desenho sem perder dinheiro', () => {
    const muitos = [8, 7, 6, 5, 4, 3, 2, 1].map((valor, i) => ({ nome: `P${i}`, valor }))
    const soma = (l) => l.reduce((s, p) => s + p.valor, 0)
    expect(soma(encurtar(muitos))).toBe(soma(muitos))
    expect(encurtar(muitos).length).toBeLessThan(muitos.length)
  })

  const abrir = (extra) => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<ExpenseSplitFormModal open onClose={vi.fn()} onSubmit={onSubmit} {...extra} />)
    digitar('Quanto deu', '9000')
    digitar('O que foi', 'Pizza')
    return onSubmit
  }
  const por = (nome) => {
    digitar('Nome de quem tava junto', nome)
    tocar('Pôr')
  }

  it('não deixa a mesma pessoa entrar duas vezes', () => {
    abrir()
    por('Ana')
    por(' ana ')
    expect(screen.getByRole('alert')).toHaveTextContent('já tá na conta')
    por('Você')
    expect(screen.getByRole('alert')).toHaveTextContent('já tá na conta')
  })

  it('nome escrito e esquecido entra na conta em vez de sumir', async () => {
    const onSubmit = abrir()
    digitar('Nome de quem tava junto', 'Ana')
    tocar('Rachar')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Tirar Ana' })).toBeInTheDocument()
    tocar('Rachar')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      valorTotal: 90,
      participantes: [{ nome: 'Ana' }],
      pagoPor: 'VOCE',
    })
  })

  it('valores diferentes precisam somar o total', () => {
    const onSubmit = abrir()
    por('Ana')
    fireEvent.click(screen.getByRole('radio', { name: 'Cada um com um valor' }))
    digitar('Ana', '1000')
    expect(screen.getByText(/Falta distribuir/)).toHaveTextContent('35,00')
    tocar('Rachar')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('somar o total')
  })

  it('tirar quem pagou devolve o pagamento pra você', async () => {
    const onSubmit = abrir()
    por('Ana')
    por('Bia')
    fireEvent.click(within(screen.getByRole('group', { name: 'Quem pagou' })).getByRole('button', { name: 'Ana' }))
    tocar('Tirar Ana')
    tocar('Rachar')
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0][0].pagoPor).toBe('VOCE')
  })
})

describe('Dívidas', () => {
  const hoje = new Date(2026, 11, 1, 12)
  const divida = (extra) => ({
    id: 'd',
    direcao: 'ME_DEVEM',
    nomePessoa: 'Ana',
    valor: '100',
    valorPago: '40',
    valorRestante: '60',
    dataEmprestimo: '2026-11-01T12:00:00.000Z',
    pagamentos: [{ id: 'p1', valor: '40' }],
    ...extra,
  })
  const prazo = (id, dias, extra) => divida({ id, prazoDevolucao: addDays(hoje, dias).toISOString(), ...extra })

  it('linha dos prazos: só abertas e perto, atrasada no começo, sem amontoar', () => {
    const lista = prazosPelaFrente(
      [
        prazo('c', 11),
        prazo('a', -5),
        prazo('b', 10),
        prazo('longe', 90),
        prazo('q', 3, { quitada: true }),
        divida({ id: 's' }),
      ],
      hoje
    )
    expect(lista.map((p) => p.divida.id)).toEqual(['a', 'b', 'c'])
    expect(lista[0].posicao).toBe(0)
    expect(lista[2].posicao - lista[1].posicao).toBeGreaterThan(15)
  })

  const resumo = (a, b, extra) => ({ meDevem: { total: a }, euDevo: { total: b }, ...extra })
  it.each([
    [resumo('100.00', '30.00', { saldoLiquido: '70.00' }), /entram R\$\s?70,00/],
    [resumo('10.10', '25.30', { saldoLiquido: '-15.20' }), /saem R\$\s?15,20/],
    [resumo('50.00', '20.00'), /entram R\$\s?30,00/],
    [resumo('0.00', '0.00', { saldoLiquido: '0.00' }), /Ninguém deve nada/],
  ])('fala o saldo dos dois lados (RN-080)', (dados, fala) => {
    render(<DebtResumo resumo={dados} />)
    expect(screen.getByRole('region', { name: 'Resumo das dívidas' })).toHaveTextContent(fala)
  })

  it('quitada aos poucos não reabre; quitada de uma vez reabre', () => {
    const { rerender } = render(
      <DebtCard divida={divida({ quitada: true, pagamentos: [{ id: 'p1', valor: '100' }] })} />
    )
    expect(screen.queryByRole('button', { name: /reabrir/i })).not.toBeInTheDocument()
    rerender(<DebtCard divida={divida({ quitada: true, valorPago: '0', pagamentos: [] })} />)
    expect(screen.getByRole('button', { name: /reabrir/i })).toBeInTheDocument()
  })

  it('pagamento parcial diz quanto vai faltar e não passa do que falta', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<DebtPaymentModal open divida={divida()} onClose={vi.fn()} onSubmit={onSubmit} />)
    digitar('Quanto foi', '7000')
    expect(screen.getByText(/Passa do que falta/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anotar' })).toBeDisabled()
    digitar('Quanto foi', '2500')
    expect(screen.getByText(/Ainda vão faltar/)).toHaveTextContent('35,00')
    tocar('Anotar')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ valor: 25 })))
  })

  it('empréstimo novo sem prazo vai sem prazo; o atalho põe a data', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<DebtFormModal open onClose={vi.fn()} onSubmit={onSubmit} conhecidos={['Bruno']} />)
    digitar('Quanto', '5000')
    tocar('Bruno')
    tocar('Anotar')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      nomePessoa: 'Bruno',
      valor: 50,
      prazoDevolucao: null,
      direcao: 'ME_DEVEM',
    })
    tocar('15 dias')
    tocar('Anotar')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
    expect(onSubmit.mock.calls[1][0].prazoDevolucao).toBeTruthy()
  })
})

describe('Grupos', () => {
  beforeEach(() => vi.clearAllMocks())
  const membros = [
    { id: 'eu', nome: 'Matheus', souEu: true, papel: 'ADMIN' },
    { id: 'ana', nome: 'Ana', papel: 'MEMBRO' },
  ]
  const grupo = {
    id: 'g',
    nome: 'Chile',
    meuPapel: 'ADMIN',
    membros,
    quantidadeMembros: 2,
    codigoConvite: 'PULSO-AB12CD34',
  }

  it('pote de cada um é medido pela parte dele', () => {
    const potes = potesDaMeta({ valorAlvo: '200', aportesPorMembro: [{ usuarioId: 'eu', total: '150' }] }, membros)
    expect(potes.map(({ posto, falta, cheio }) => ({ posto, falta, cheio }))).toEqual([
      { posto: 150, falta: 0, cheio: 100 },
      { posto: 0, falta: 100, cheio: 0 },
    ])
  })

  it('quem só participa sai do grupo, mas não exclui', () => {
    render(
      <MemoryRouter>
        <GroupCard grupo={{ ...grupo, meuPapel: 'MEMBRO' }} />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Sair de Chile' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Excluir Chile' })).not.toBeInTheDocument()
  })

  it('só quem cuida muda papéis, nunca o próprio, e tirar pede confirmação', async () => {
    const onRemoveMember = vi.fn().mockResolvedValue()
    const props = { grupo, onRemoveMember, onChangeRole: vi.fn().mockResolvedValue(), onInvite: vi.fn() }
    const { rerender } = render(<GroupPessoas {...props} isAdmin />)
    expect(screen.queryByRole('button', { name: /Tirar Você/ })).not.toBeInTheDocument()
    tocar('Tirar Ana do grupo')
    expect(onRemoveMember).not.toHaveBeenCalled()
    tocar('Tirar')
    await waitFor(() => expect(onRemoveMember).toHaveBeenCalledWith('ana'))
    rerender(<GroupPessoas {...props} isAdmin={false} />)
    expect(screen.queryByRole('button', { name: /admin/ })).not.toBeInTheDocument()
  })

  it('conversa: a sua fica do seu lado e o texto não some se o envio falhar', async () => {
    const onSend = vi.fn().mockRejectedValueOnce(new Error('sem internet')).mockResolvedValue()
    const mensagens = [
      { id: '1', usuarioId: 'ana', nome: 'Ana', conteudo: 'Oi', criadoEm: '2026-12-01T12:00:00Z' },
      { id: '2', usuarioId: 'eu', nome: 'Matheus', conteudo: 'Opa', criadoEm: '2026-12-01T12:01:00Z' },
    ]
    render(<GroupConversa mensagens={mensagens} meuId="eu" onSend={onSend} digitando={['Ana']} />)
    expect(screen.getByText('Opa').closest('li')).toHaveClass('conversa__minha')
    expect(screen.getByText('Oi').closest('li')).not.toHaveClass('conversa__minha')
    expect(screen.getByText('Ana tá escrevendo')).toBeInTheDocument()
    const campo = screen.getByLabelText('Escrever mensagem')
    fireEvent.change(campo, { target: { value: 'Bora' } })
    tocar('Enviar mensagem')
    await waitFor(() => expect(onSend).toHaveBeenCalledWith('Bora'))
    expect(campo).toHaveValue('Bora')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled())
    tocar('Enviar mensagem')
    await waitFor(() => expect(campo).toHaveValue(''))
  })

  it('meta pela metade avisa em vez de sumir calada', () => {
    const onSubmit = vi.fn()
    render(<CreateGroupGoalsModal open grupo={grupo} onClose={vi.fn()} onSubmit={onSubmit} />)
    digitar('Juntar pra quê?', 'Hotel')
    tocar('Criar meta')
    expect(screen.getByRole('alert')).toHaveTextContent('nome, valor e prazo')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('tirar a foto manda nulo; link estranho não passa', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(
      <ChangeGroupImageModal
        open
        grupo={{ ...grupo, urlImagem: 'https://a.com/x.jpg' }}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    )
    digitar('Ou o link de uma foto', 'javascript:alert(1)')
    tocar('Salvar foto')
    expect(screen.getByRole('alert')).toHaveTextContent('http')
    tocar('Tirar foto')
    tocar('Salvar foto')
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ urlImagem: null }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('busca que falha não parece lista vazia', async () => {
    grupoService.listarGrupos.mockRejectedValueOnce(new Error('x')).mockResolvedValue([])
    render(
      <MemoryRouter>
        <GroupsPage />
      </MemoryRouter>
    )
    expect(await screen.findByText('Não consegui abrir seus grupos')).toBeInTheDocument()
    expect(screen.queryByText('Junta a galera')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /tentar/i }))
    expect(await screen.findByText('Junta a galera')).toBeInTheDocument()
  })
})

describe('Viagem', () => {
  it('trajeto sem ajuste de temporada não derruba a tela', () => {
    render(
      <TripTransporte dados={{ disponivel: true, valorMedioBrl: 650, fonte: 'estimativa', ajusteSazonal: null }} />
    )
    expect(screen.getByText('Estimativa')).toBeInTheDocument()
  })

  it('cidade brasileira sem desenho não vira Brasília', () => {
    expect(cenaDoDestino({ destinoMeta: { label: 'Macaé', countryName: 'Brasil' } })).toBeNull()
    expect(cenaDoDestino({ destinoMeta: { label: 'Brasília', countryName: 'Brasil' } })).toBe('brasilia')
  })
})
