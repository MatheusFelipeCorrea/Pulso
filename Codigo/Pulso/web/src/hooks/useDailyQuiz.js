import { useCallback, useEffect, useRef, useState } from 'react'
import { obterQuizDeHoje, responderQuiz } from '../services/gamificationService.js'

const mensagemDeErro = (error, padrao) => error?.response?.data?.message ?? padrao

/**
 * Estado do quiz do dia. `fase`: 'carregando' | 'erro' | 'pergunta' | 'resposta' | 'conclusao'.
 * Erro de rede ao responder mantém a escolha e deixa tentar de novo (`erroEnvio`).
 */
export function useDailyQuiz({ ativo = true } = {}) {
  const [quiz, setQuiz] = useState(null)
  const [fase, setFase] = useState('carregando')
  const [erro, setErro] = useState(null)
  const [ordem, setOrdem] = useState(null)
  const [escolha, setEscolha] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState(null)
  const controle = useRef(null)

  const carregar = useCallback(async () => {
    controle.current?.abort()
    const abort = new AbortController()
    controle.current = abort
    setFase('carregando')
    setErro(null)
    try {
      const dados = await obterQuizDeHoje({ signal: abort.signal })
      setQuiz(dados)
      setEscolha(null)
      setFeedback(null)
      setErroEnvio(null)
      if (dados.status === 'CONCLUIDO') {
        setResultado(dados.resultado ?? null)
        setFase('conclusao')
      } else {
        setOrdem(dados.proxima ?? 1)
        setFase('pergunta')
      }
    } catch (e) {
      if (abort.signal.aborted || e?.code === 'ERR_CANCELED') return
      setErro({ status: e?.response?.status ?? null, mensagem: mensagemDeErro(e, 'Não foi possível carregar o quiz.') })
      setFase('erro')
    }
  }, [])

  useEffect(() => {
    if (!ativo) return undefined
    let cancelado = false
    // adia 1 microtask: o carregamento muda estado e não deve rodar de forma síncrona no efeito
    Promise.resolve().then(() => {
      if (!cancelado) carregar()
    })
    return () => {
      cancelado = true
      controle.current?.abort()
    }
  }, [ativo, carregar])

  const perguntaAtual = quiz?.perguntas.find((p) => p.ordem === ordem) ?? null

  const enviar = useCallback(
    async (valor) => {
      if (!perguntaAtual || enviando) return
      setEnviando(true)
      setErroEnvio(null)
      try {
        const dados = await responderQuiz({ ordem: perguntaAtual.ordem, escolha: valor })
        setFeedback(dados)
        setQuiz((atual) => ({
          ...atual,
          respondidas: atual.respondidas + 1,
          acertos: atual.acertos + (dados.correta ? 1 : 0),
          perguntas: atual.perguntas.map((p) =>
            p.ordem === perguntaAtual.ordem
              ? {
                  ...p,
                  respondida: true,
                  escolha: valor,
                  correta: dados.correta,
                  indiceCorreto: dados.indiceCorreto,
                  explicacao: dados.explicacao,
                }
              : p
          ),
        }))
        setFase('resposta')
      } catch (e) {
        if (e?.response?.status === 409) {
          await carregar()
        } else {
          setErroEnvio(mensagemDeErro(e, 'Não deu para enviar sua resposta. Tente de novo.'))
        }
      } finally {
        setEnviando(false)
      }
    },
    [perguntaAtual, enviando, carregar]
  )

  const confirmar = useCallback(() => (escolha === null ? undefined : enviar(escolha)), [escolha, enviar])
  const pular = useCallback(() => enviar(null), [enviar])
  const tentarNovamente = useCallback(
    () => (fase === 'erro' ? carregar() : enviar(escolha)),
    [fase, carregar, enviar, escolha]
  )

  const proxima = useCallback(() => {
    if (feedback?.concluido) {
      setResultado(feedback.resultado ?? null)
      setFase('conclusao')
      return
    }
    const seguinte = quiz?.perguntas.find((p) => !p.respondida)
    setOrdem(seguinte?.ordem ?? ordem)
    setEscolha(null)
    setFeedback(null)
    setFase('pergunta')
  }, [feedback, quiz, ordem])

  return {
    quiz,
    fase,
    erro,
    perguntaAtual,
    escolha,
    escolher: setEscolha,
    feedback,
    resultado,
    enviando,
    erroEnvio,
    confirmar,
    pular,
    proxima,
    tentarNovamente,
  }
}
