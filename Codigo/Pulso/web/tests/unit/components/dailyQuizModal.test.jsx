import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../src/services/gamificationService.js', () => ({
  obterQuizDeHoje: vi.fn(),
  responderQuiz: vi.fn(),
}))

import { obterQuizDeHoje, responderQuiz } from '../../../src/services/gamificationService.js'
import { DailyQuizModal } from '../../../src/components/features/gamification/DailyQuiz/DailyQuizModal.jsx'

const pergunta = (ordem, extra = {}) => ({
  ordem,
  tema: 'ORCAMENTO',
  temaLabel: 'Orçamento',
  enunciado: `Pergunta ${ordem}?`,
  alternativas: [`Alt A${ordem}`, `Alt B${ordem}`, `Alt C${ordem}`, `Alt D${ordem}`],
  respondida: false,
  ...extra,
})

const quizBase = (extra = {}) => ({
  dia: '2026-12-24',
  status: 'PENDENTE',
  total: 7,
  respondidas: 0,
  acertos: 0,
  xpGanho: 0,
  proxima: 1,
  perguntas: [1, 2, 3, 4, 5, 6, 7].map((o) => pergunta(o)),
  ...extra,
})

const RESULTADO = {
  acertos: 5,
  total: 7,
  perfeito: false,
  xpGanho: 45,
  elo: { tier: 'BRONZE', divisao: 'II', rotulo: 'Bronze II', progresso: 40, proximo: { rotulo: 'Bronze I', xp: 500 } },
  eloAnterior: { tier: 'BRONZE', divisao: 'III', rotulo: 'Bronze III', progresso: 95 },
  subiuDeElo: true,
}

const abrir = (onClose = vi.fn()) => {
  render(<DailyQuizModal isOpen onClose={onClose} />)
  return onClose
}

describe('DailyQuizModal (PULSO-TASK-262)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    obterQuizDeHoje.mockResolvedValue(quizBase())
    responderQuiz.mockResolvedValue({
      ordem: 1,
      correta: true,
      indiceCorreto: 2,
      explicacao: 'Porque sim.',
      xpGanho: 5,
      concluido: false,
    })
  })

  it('fechado não renderiza nem busca o quiz', () => {
    render(<DailyQuizModal isOpen={false} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(obterQuizDeHoje).not.toHaveBeenCalled()
  })

  it('estado 1: cabeçalho, progresso, 4 alternativas como radiogroup e confirmar desabilitado', async () => {
    abrir()
    expect(await screen.findByText('Pergunta 1 de 7')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Quiz do dia' })).toBeInTheDocument()
    expect(screen.getByText('Cada acerto vale XP.')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(4)
    expect(screen.getByRole('progressbar', { name: '' })).toHaveAttribute('aria-valuemax', '7')
    expect(screen.getByRole('button', { name: 'Conferir' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Pular pergunta' })).toBeEnabled()
  })

  it('acertar: marca a certa em verde, mostra "Correto!", o XP e a explicação', async () => {
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt C1/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))

    expect(responderQuiz).toHaveBeenCalledWith({ ordem: 1, escolha: 2 })
    expect(await screen.findByText('Isso aí!')).toBeInTheDocument()
    expect(screen.getByText('Porque sim.')).toBeInTheDocument()
    expect(await screen.findByText(/^\+5 XP$/)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Alt C1/ })).toHaveClass('pulso-quiz__alternativa--certa')
    expect(screen.getByRole('button', { name: /Próxima pergunta/ })).toBeInTheDocument()
  })

  it('errar: a escolhida fica vermelha, a certa verde e o texto é "Quase!"', async () => {
    responderQuiz.mockResolvedValue({
      ordem: 1,
      correta: false,
      indiceCorreto: 2,
      explicacao: 'A certa é a C.',
      xpGanho: 0,
      concluido: false,
    })
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt A1/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))

    expect(await screen.findByText('Quase!')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Alt A1/ })).toHaveClass('pulso-quiz__alternativa--errada')
    expect(screen.getByRole('radio', { name: /Alt C1/ })).toHaveClass('pulso-quiz__alternativa--certa')
    expect(screen.queryByText(/^\+\d+ XP$/)).toBeNull()
  })

  it('pular envia escolha null e mostra a resposta certa', async () => {
    responderQuiz.mockResolvedValue({
      ordem: 1,
      correta: false,
      indiceCorreto: 2,
      explicacao: 'Fica para a próxima.',
      xpGanho: 0,
      concluido: false,
    })
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('button', { name: 'Pular pergunta' }))

    expect(responderQuiz).toHaveBeenCalledWith({ ordem: 1, escolha: null })
    expect(await screen.findByText('Fica para a próxima.')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Alt C1/ })).toHaveClass('pulso-quiz__alternativa--certa')
  })

  it('avança para a pergunta seguinte e o segmento da anterior fica verde', async () => {
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt C1/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))
    await user.click(await screen.findByRole('button', { name: /Próxima pergunta/ }))

    expect(await screen.findByText('Pergunta 2 de 7')).toBeInTheDocument()
    expect(screen.getByText('Pergunta 2?')).toBeInTheDocument()
    expect(document.querySelectorAll('.pulso-quiz__segmento--certa')).toHaveLength(1)
  })

  it('retomar no meio: abre na primeira pergunta sem resposta', async () => {
    obterQuizDeHoje.mockResolvedValue(
      quizBase({
        status: 'EM_ANDAMENTO',
        respondidas: 2,
        acertos: 1,
        proxima: 3,
        perguntas: [
          pergunta(1, { respondida: true, escolha: 2, correta: true, indiceCorreto: 2, explicacao: 'x' }),
          pergunta(2, { respondida: true, escolha: 0, correta: false, indiceCorreto: 1, explicacao: 'y' }),
          ...[3, 4, 5, 6, 7].map((o) => pergunta(o)),
        ],
      })
    )
    abrir()
    expect(await screen.findByText('Pergunta 3 de 7')).toBeInTheDocument()
    expect(document.querySelectorAll('.pulso-quiz__segmento--certa')).toHaveLength(1)
    expect(document.querySelectorAll('.pulso-quiz__segmento--errada')).toHaveLength(1)
  })

  it('estado 3: a última resposta leva ao resumo com acertos, XP, elo e subida de elo', async () => {
    obterQuizDeHoje.mockResolvedValue(
      quizBase({
        status: 'EM_ANDAMENTO',
        respondidas: 6,
        acertos: 4,
        proxima: 7,
        perguntas: [
          ...[1, 2, 3, 4, 5, 6].map((o) =>
            pergunta(o, { respondida: true, escolha: 2, correta: true, indiceCorreto: 2, explicacao: 'ok' })
          ),
          pergunta(7),
        ],
      })
    )
    responderQuiz.mockResolvedValue({
      ordem: 7,
      correta: true,
      indiceCorreto: 2,
      explicacao: 'Fim.',
      xpGanho: 5,
      concluido: true,
      resultado: RESULTADO,
    })
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt C7/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))
    await user.click(await screen.findByRole('button', { name: 'Ver resultado' }))

    expect(await screen.findByText('Terminou!')).toBeInTheDocument()
    expect(screen.getByText('Você acertou 5 de 7')).toBeInTheDocument()
    expect(screen.getByLabelText('45 de XP ganhos')).toBeInTheDocument()
    expect(screen.getByText('Você subiu pra Bronze II!')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Elo Bronze II' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Progresso no elo' })).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText(/Próximo: Bronze I/)).toBeInTheDocument()
  })

  it('quiz já concluído abre direto o resumo do dia', async () => {
    obterQuizDeHoje.mockResolvedValue(
      quizBase({ status: 'CONCLUIDO', resultado: { ...RESULTADO, perfeito: true, subiuDeElo: false } })
    )
    abrir()
    expect(await screen.findByText('Acertou tudo!')).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(responderQuiz).not.toHaveBeenCalled()
  })

  it('erro de rede ao responder mantém a escolha e oferece "Tentar novamente"', async () => {
    responderQuiz.mockRejectedValueOnce(new Error('rede'))
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt C1/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui mandar')
    expect(screen.getByRole('radio', { name: /Alt C1/ })).toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(responderQuiz).toHaveBeenCalledTimes(2)
    expect(responderQuiz).toHaveBeenLastCalledWith({ ordem: 1, escolha: 2 })
    expect(await screen.findByText('Isso aí!')).toBeInTheDocument()
  })

  it('erro ao carregar mostra a mensagem e tenta de novo', async () => {
    obterQuizDeHoje.mockRejectedValueOnce(Object.assign(new Error('x'), { response: { status: 500 } }))
    const user = userEvent.setup()
    abrir()
    expect(await screen.findByRole('alert')).toHaveTextContent('Não consegui abrir o quiz.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('Pergunta 1 de 7')).toBeInTheDocument()
  })

  it('módulo desligado (403): mostra o aviso da API e não oferece tentar de novo', async () => {
    obterQuizDeHoje.mockRejectedValue({ response: { status: 403, data: { message: 'A gamificação está desligada.' } } })
    abrir()
    expect(await screen.findByRole('alert')).toHaveTextContent('A gamificação está desligada.')
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull()
  })

  it('409 (já respondida em outra aba) recarrega o quiz', async () => {
    responderQuiz.mockRejectedValueOnce({ response: { status: 409 } })
    obterQuizDeHoje
      .mockResolvedValueOnce(quizBase())
      .mockResolvedValueOnce(
        quizBase({
          respondidas: 1,
          proxima: 2,
          perguntas: [
            pergunta(1, { respondida: true, escolha: 0, correta: false, indiceCorreto: 2, explicacao: 'x' }),
            ...[2, 3, 4, 5, 6, 7].map((o) => pergunta(o)),
          ],
        })
      )
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('radio', { name: /Alt C1/ }))
    await user.click(screen.getByRole('button', { name: 'Conferir' }))
    expect(await screen.findByText('Pergunta 2 de 7')).toBeInTheDocument()
  })

  describe('teclado e acessibilidade', () => {
    it('1–4 e A–D escolhem; Enter confirma e depois avança', async () => {
      abrir()
      await screen.findByText('Pergunta 1 de 7')
      const dialogo = screen.getByRole('dialog')

      fireEvent.keyDown(dialogo, { key: '2' })
      expect(screen.getByRole('radio', { name: /Alt B1/ })).toBeChecked()
      fireEvent.keyDown(dialogo, { key: 'd' })
      expect(screen.getByRole('radio', { name: /Alt D1/ })).toBeChecked()
      fireEvent.keyDown(dialogo, { key: 'c' })
      fireEvent.keyDown(dialogo, { key: 'Enter' })

      expect(await screen.findByText('Isso aí!')).toBeInTheDocument()
      expect(responderQuiz).toHaveBeenCalledWith({ ordem: 1, escolha: 2 })

      fireEvent.keyDown(dialogo, { key: 'Enter' })
      expect(await screen.findByText('Pergunta 2 de 7')).toBeInTheDocument()
    })

    it('Enter sem escolha não envia; Esc fecha', async () => {
      const onClose = abrir()
      await screen.findByText('Pergunta 1 de 7')
      const dialogo = screen.getByRole('dialog')
      fireEvent.keyDown(dialogo, { key: 'Enter' })
      expect(responderQuiz).not.toHaveBeenCalled()
      fireEvent.keyDown(dialogo, { key: 'Escape' })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('Tab fica preso dentro do modal', async () => {
      abrir()
      await screen.findByText('Pergunta 1 de 7')
      const dialogo = screen.getByRole('dialog')
      const pular = within(dialogo).getByRole('button', { name: 'Pular pergunta' })
      const fechar = within(dialogo).getByRole('button', { name: 'Fechar' })

      await act(async () =>
        within(dialogo)
          .getByRole('radio', { name: /Alt A1/ })
          .focus()
      )
      pular.focus()
      // último focável é "Pular pergunta" (Confirmar está desabilitado): Tab volta ao primeiro
      fireEvent.keyDown(pular, { key: 'Tab' })
      expect(fechar).toHaveFocus()
      fireEvent.keyDown(fechar, { key: 'Tab', shiftKey: true })
      expect(pular).toHaveFocus()
    })

    it('anuncia acerto e erro em uma região aria-live', async () => {
      responderQuiz.mockResolvedValue({
        ordem: 1,
        correta: false,
        indiceCorreto: 2,
        explicacao: 'x',
        xpGanho: 0,
        concluido: false,
      })
      const user = userEvent.setup()
      abrir()
      await user.click(await screen.findByRole('radio', { name: /Alt A1/ }))
      await user.click(screen.getByRole('button', { name: 'Conferir' }))
      await waitFor(() =>
        expect(document.querySelector('[aria-live="assertive"]')).toHaveTextContent(
          'Resposta incorreta. A certa era: Alt C1.'
        )
      )
    })

    it('Enter em cima de "Fechar" não responde a pergunta', async () => {
      abrir()
      await screen.findByText('Pergunta 1 de 7')
      fireEvent.keyDown(screen.getByRole('dialog'), { key: '2' })
      fireEvent.keyDown(screen.getByRole('button', { name: 'Fechar' }), { key: 'Enter' })
      expect(responderQuiz).not.toHaveBeenCalled()
    })

    it('fechar pelo botão chama onClose', async () => {
      const user = userEvent.setup()
      const onClose = abrir()
      await user.click(await screen.findByRole('button', { name: 'Fechar' }))
      expect(onClose).toHaveBeenCalled()
    })
  })
})
