import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { useDailyQuiz } from '../../../../hooks/useDailyQuiz.js'
import { useReducedMotion } from '@/design-system/hooks/useReducedMotion.js'
import { useContadorAnimado } from '../../../../utils/gamification/motion.js'
import { Lampada } from '@/components/illustrations/desenhos/Lampada.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { EloEmblem } from '../EloEmblem/EloEmblem.jsx'
import { Confetti } from './Confetti.jsx'

const LETRAS = ['A', 'B', 'C', 'D']
const TECLAS = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }

function Progresso({ quiz, ordem }) {
  return (
    <div className="pulso-quiz__progresso">
      <p className="pulso-quiz__contagem">
        Pergunta {ordem} de {quiz.total}
      </p>
      <div
        className="pulso-quiz__segmentos"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={quiz.total}
        aria-valuenow={quiz.respondidas}
      >
        {quiz.perguntas.map((p) => (
          <span
            key={p.ordem}
            className={[
              'pulso-quiz__segmento',
              p.respondida && (p.correta ? 'pulso-quiz__segmento--certa' : 'pulso-quiz__segmento--errada'),
              p.ordem === ordem && 'pulso-quiz__segmento--atual',
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>
    </div>
  )
}

function Alternativas({ pergunta, escolha, onEscolher, feedback, bloqueado }) {
  const respondida = Boolean(feedback)
  return (
    <div className="pulso-quiz__alternativas" role="radiogroup" aria-labelledby="quiz-enunciado">
      {pergunta.alternativas.map((texto, i) => {
        const selecionada = (respondida ? feedback.escolhaDada : escolha) === i
        const certa = respondida && i === feedback.indiceCorreto
        const errada = respondida && selecionada && !certa
        return (
          <button
            key={texto}
            type="button"
            role="radio"
            aria-checked={selecionada}
            disabled={respondida || bloqueado}
            onClick={() => onEscolher(i)}
            className={[
              'pulso-quiz__alternativa',
              selecionada && 'pulso-quiz__alternativa--selecionada',
              certa && 'pulso-quiz__alternativa--certa',
              errada && 'pulso-quiz__alternativa--errada',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="pulso-quiz__letra" aria-hidden="true">
              {LETRAS[i]}
            </span>
            <span className="pulso-quiz__texto">{texto}</span>
            {certa && <Check size={18} aria-label="Resposta correta" className="pulso-quiz__marca" />}
            {errada && <X size={18} aria-label="Sua resposta, incorreta" className="pulso-quiz__marca" />}
          </button>
        )
      })}
    </div>
  )
}

function Explicacao({ feedback }) {
  const xp = useContadorAnimado(feedback.xpGanho, { duracao: 500 })
  const certa = feedback.correta
  return (
    <div
      className={`pulso-quiz__explicacao ${certa ? 'pulso-quiz__explicacao--certa' : 'pulso-quiz__explicacao--errada'}`}
    >
      <div className="pulso-quiz__explicacao-topo">
        <strong>{certa ? 'Isso aí!' : 'Quase!'}</strong>
        {feedback.xpGanho > 0 && <span className="pulso-quiz__xp-ganho">+{xp} XP</span>}
      </div>
      <p>{feedback.explicacao}</p>
    </div>
  )
}

function Conclusao({ resultado, onFechar }) {
  const reduzido = useReducedMotion()
  const xp = useContadorAnimado(resultado?.xpGanho ?? 0)
  const mudouDeElo =
    resultado?.eloAnterior?.tier !== resultado?.elo?.tier || resultado?.eloAnterior?.divisao !== resultado?.elo?.divisao
  const inicio = mudouDeElo ? 0 : (resultado?.eloAnterior?.progresso ?? 0)
  const [barra, setBarra] = useState(reduzido ? (resultado?.elo?.progresso ?? 0) : inicio)

  useEffect(() => {
    if (reduzido) return undefined
    const t = setTimeout(() => setBarra(resultado?.elo?.progresso ?? 0), 150)
    return () => clearTimeout(t)
  }, [reduzido, resultado])

  if (!resultado) {
    return (
      <div className="pulso-quiz__conclusao">
        <h3 className="pulso-quiz__titulo-final">Terminou!</h3>
        <p className="pulso-quiz__subtitulo">Você já fez o de hoje. Amanhã tem outro.</p>
        <Button type="button" variant="primary" onClick={onFechar}>
          Fechar
        </Button>
      </div>
    )
  }

  return (
    <div className="pulso-quiz__conclusao">
      <Confetti />
      <h3 className="pulso-quiz__titulo-final">{resultado.perfeito ? 'Acertou tudo!' : 'Terminou!'}</h3>
      <p className="pulso-quiz__subtitulo">
        Você acertou {resultado.acertos} de {resultado.total}
      </p>
      <p className="pulso-quiz__xp-total" aria-label={`${resultado.xpGanho} de XP ganhos`}>
        +{xp} <span>XP</span>
      </p>

      <div className={`pulso-quiz__elo ${resultado.subiuDeElo ? 'pulso-quiz__elo--subiu' : ''}`}>
        <EloEmblem tier={resultado.elo.tier} divisao={resultado.elo.divisao} size="lg" />
        <div className="pulso-quiz__elo-info">
          <strong>{resultado.subiuDeElo ? `Você subiu pra ${resultado.elo.rotulo}!` : resultado.elo.rotulo}</strong>
          <div
            className="pulso-quiz__barra"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(resultado.elo.progresso)}
            aria-label="Progresso no elo"
          >
            <span className="pulso-quiz__barra-preenchida" style={{ width: `${barra}%` }} />
          </div>
          {resultado.elo.proximo && (
            <small>
              Próximo: {resultado.elo.proximo.rotulo} ({resultado.elo.proximo.xp} XP)
            </small>
          )}
        </div>
      </div>

      <Button variant="primary" onClick={onFechar} data-quiz-action>
        Fechar
      </Button>
    </div>
  )
}

/**
 * Quiz do dia (PULSO-TASK-262): 7 perguntas em 3 estados — pergunta, resposta e conclusão.
 * Teclado: 1–4 ou A–D escolhem, Enter confirma/avança, Esc fecha; o foco fica preso no modal.
 */
export function DailyQuizModal({ isOpen, onClose, onConcluido }) {
  const q = useDailyQuiz({ ativo: isOpen })
  const tituloRef = useRef(null)

  const { fase, quiz, perguntaAtual, escolha, feedback } = q
  const ultima = Boolean(feedback?.concluido)
  const feedbackCompleto =
    feedback && perguntaAtual ? { ...feedback, escolhaDada: perguntaAtual.escolha ?? null } : null

  // avisa a tela por trás assim que o quiz fecha (a fase "conclusao" aparece uma vez por abertura)
  const onConcluidoRef = useRef(onConcluido)
  useEffect(() => {
    onConcluidoRef.current = onConcluido
  }, [onConcluido])
  useEffect(() => {
    if (fase === 'conclusao') onConcluidoRef.current?.()
  }, [fase])

  useEffect(() => {
    if (fase === 'pergunta') tituloRef.current?.focus()
  }, [fase, perguntaAtual?.ordem])

  const anuncio =
    fase === 'resposta' && feedback
      ? feedback.correta
        ? 'Resposta correta!'
        : `Resposta incorreta. A certa era: ${perguntaAtual?.alternativas[feedback.indiceCorreto]}.`
      : ''

  const aoTeclar = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (fase === 'pergunta' && !q.enviando && e.key.toLowerCase() in TECLAS) {
      const i = TECLAS[e.key.toLowerCase()]
      if (i < perguntaAtual.alternativas.length) q.escolher(i)
      return
    }
    // num botão (pular, fechar, próxima) o Enter já faz o que o botão diz
    const noBotao = e.target.closest?.('button, a') && !e.target.closest('.pulso-quiz__alternativa')
    if (e.key === 'Enter' && !noBotao) {
      e.preventDefault()
      if (fase === 'pergunta') q.confirmar()
      else if (fase === 'resposta') q.proxima()
    }
  }

  // os atalhos valem com o foco em qualquer lugar da janela
  const teclarRef = useRef(aoTeclar)
  useEffect(() => {
    teclarRef.current = aoTeclar
  })
  useEffect(() => {
    if (!isOpen) return undefined
    const ouvir = (e) => teclarRef.current(e)
    document.addEventListener('keydown', ouvir)
    return () => document.removeEventListener('keydown', ouvir)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="lg"
      closeOnOverlay={fase !== 'pergunta' || escolha === null}
      capa={{ titulo: 'Quiz do dia', texto: 'Cada acerto vale XP.', cor: 'roxo', desenho: <Lampada /> }}
    >
      <div className="pulso-quiz">
        <div className="pulso-quiz__corpo">
          {fase === 'carregando' && (
            <p className="pulso-quiz__estado" role="status">
              Escolhendo suas perguntas.
            </p>
          )}

          {fase === 'erro' && (
            <div className="pulso-quiz__estado" role="alert">
              <p>{q.erro?.mensagem}</p>
              {q.erro?.status !== 403 && (
                <Button variant="primary" onClick={q.tentarNovamente} data-quiz-action>
                  Tentar de novo
                </Button>
              )}
            </div>
          )}

          {(fase === 'pergunta' || fase === 'resposta') && perguntaAtual && (
            <div key={perguntaAtual.ordem} className="pulso-quiz__pergunta">
              <Progresso quiz={quiz} ordem={perguntaAtual.ordem} />
              <p className="pulso-quiz__tema">{perguntaAtual.temaLabel}</p>
              <h3 id="quiz-enunciado" ref={tituloRef} tabIndex={-1} className="pulso-quiz__enunciado">
                {perguntaAtual.enunciado}
              </h3>
              <Alternativas
                pergunta={perguntaAtual}
                escolha={escolha}
                onEscolher={q.escolher}
                feedback={fase === 'resposta' ? feedbackCompleto : null}
                bloqueado={q.enviando}
              />
              {fase === 'resposta' && feedback && <Explicacao feedback={feedback} />}
              {q.erroEnvio && (
                <p className="pulso-quiz__erro-envio" role="alert">
                  {q.erroEnvio}
                </p>
              )}
            </div>
          )}

          {fase === 'conclusao' && <Conclusao resultado={q.resultado} onFechar={onClose} />}
        </div>

        {(fase === 'pergunta' || fase === 'resposta') && perguntaAtual && (
          <footer className="pulso-quiz__rodape">
            {fase === 'pergunta' ? (
              <>
                <Button variant="ghost" onClick={q.pular} disabled={q.enviando} data-quiz-action>
                  Pular pergunta
                </Button>
                {q.erroEnvio ? (
                  <Button variant="primary" onClick={q.tentarNovamente} disabled={q.enviando} data-quiz-action>
                    Tentar de novo
                  </Button>
                ) : (
                  <Button variant="primary" onClick={q.confirmar} disabled={escolha === null || q.enviando}>
                    {q.enviando ? 'Conferindo' : 'Conferir'}
                  </Button>
                )}
              </>
            ) : (
              <Button variant="primary" onClick={q.proxima}>
                {ultima ? 'Ver resultado' : 'Próxima pergunta'} <ArrowRight size={18} aria-hidden="true" />
              </Button>
            )}
          </footer>
        )}

        <p className="sr-only" aria-live="assertive" role="status">
          {anuncio}
        </p>
      </div>
    </Modal>
  )
}

export default DailyQuizModal
