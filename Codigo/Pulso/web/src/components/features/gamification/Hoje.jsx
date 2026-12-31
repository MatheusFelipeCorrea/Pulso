import { Flame, Lightbulb, Minus, Swords } from 'lucide-react'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { calendarioDeAtividade } from '@/utils/gamification/achievementsView.js'
import {
  DIFICULDADES,
  nomeDoMes,
  situacaoDoDesafio,
  textoDeDiasRestantes,
  textoDoProgresso,
} from '@/utils/gamification/challengeFormat.js'
import { cn } from '@/design-system/utils/cn.js'

const dias = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`

const FALAS_DO_QUIZ = {
  PENDENTE: (q) => ({
    titulo: `${q.total} perguntas`,
    texto: `Uns 3 minutos, e vale até ${q.xpMaximo} XP.`,
    botao: 'Começar',
  }),
  EM_ANDAMENTO: (q) => ({
    titulo: `${q.respondidas} de ${q.total}`,
    texto: q.total - q.respondidas === 1 ? 'Falta uma pergunta.' : `Faltam ${q.total - q.respondidas} perguntas.`,
    botao: 'Continuar',
  }),
  CONCLUIDO: (q) => ({
    titulo: `${q.acertos} de ${q.total} certas`,
    texto: `Você ganhou ${q.xpGanho} XP. Amanhã tem mais.`,
    botao: 'Ver respostas',
  }),
}

export function QuizDoDia({ quiz, onAbrir }) {
  const fala = FALAS_DO_QUIZ[quiz?.status]?.(quiz)
  return (
    <section className="jogo-cartao jogo-cartao--roxo" aria-label="Quiz do dia">
      <h2>Quiz do dia</h2>
      {fala ? (
        <>
          <p>
            <strong>{fala.titulo}</strong>
            {fala.texto}
          </p>
          <span className="jogo-partes" aria-hidden="true">
            {Array.from({ length: quiz.total }, (_, i) => (
              <i key={i} data-feita={i < quiz.respondidas || quiz.status === 'CONCLUIDO' || undefined} />
            ))}
          </span>
          <button type="button" className="btn-heroi btn-heroi--claro" onClick={onAbrir}>
            {fala.botao}
          </button>
        </>
      ) : (
        <p>O quiz não chegou hoje. Volta daqui a pouco.</p>
      )}
    </section>
  )
}

export function Desafio({ desafio }) {
  const feito = desafio?.status === 'CONCLUIDO'
  const situacao = desafio ? situacaoDoDesafio(desafio) : null
  return (
    <section className="jogo-cartao jogo-cartao--verde" aria-label="Desafio do mês">
      <h2>
        <Swords size={18} aria-hidden="true" />
        {desafio ? `Desafio de ${nomeDoMes(desafio.mes).toLowerCase()}` : 'Desafio do mês'}
      </h2>
      {desafio ? (
        <>
          <p>
            <strong>{desafio.titulo}</strong>
            {desafio.descricao}
          </p>
          <div>
            <div className="jogo-cartao__conta">
              <b>{textoDoProgresso(desafio)}</b>
              {feito
                ? 'Você conseguiu!'
                : desafio.status === 'ATIVO'
                  ? textoDeDiasRestantes(desafio.diasRestantes)
                  : null}
            </div>
            <div
              className="elo-heroi__barra"
              role="progressbar"
              aria-label={textoDoProgresso(desafio)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(100, desafio.progresso))}
            >
              <span style={{ width: `${Math.min(100, desafio.progresso)}%` }} />
            </div>
          </div>
          <p>
            {feito
              ? `${desafio.recompensaXp} XP pra você.`
              : [
                  situacao?.texto,
                  `${DIFICULDADES[desafio.dificuldade] ?? desafio.dificuldade}, vale ${desafio.recompensaXp} XP.`,
                ]
                  .filter(Boolean)
                  .join('. ')}
          </p>
        </>
      ) : (
        <p>Anota uns gastos que eu monto um desafio do seu jeito.</p>
      )}
    </section>
  )
}

export function Dica({ dica }) {
  return (
    <section className="ds-card jogo-dica" aria-label="Dica do dia">
      <header>
        <Tile cor="ambar" estilo="cheio">
          <Lightbulb size={20} />
        </Tile>
        <span>
          <h2>Dica do dia</h2>
          {dica?.temaLabel}
        </span>
      </header>
      <p>{dica?.texto ?? 'Amanhã tem uma nova.'}</p>
    </section>
  )
}

/** Dias seguidos com as últimas semanas desenhadas. */
export function Sequencia({ streak, atividade }) {
  const atual = streak?.atual ?? 0
  const calendario = calendarioDeAtividade(atividade, undefined, streak)
  return (
    <section className="jogo-cartao jogo-cartao--laranja" aria-label="Sua sequência">
      <div className="sequencia__topo">
        <Flame size={34} aria-hidden="true" />
        <p>
          <strong>{atual ? dias(atual) : 'Começa hoje'}</strong>
          {atual
            ? `seguidos, seu recorde é ${dias(streak?.recorde ?? atual)}`
            : 'Anota algo ou faz o quiz pra acender.'}
        </p>
      </div>
      {atual && streak?.emRisco ? (
        <p className="sequencia__risco" role="status">
          Anota algo ou faz o quiz ainda hoje pra não perder a sequência.
        </p>
      ) : null}
      <div
        role="img"
        aria-label={`Você usou o Pulso em ${calendario.ativos} dos últimos ${calendario.dias} dias`}
        className="sequencia__dias"
      >
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((letra, i) => (
          <b key={i}>{letra}</b>
        ))}
        {calendario.semanas.flat().map((d, i) =>
          d ? (
            <span key={d.dia} className={cn(d.ativo && 'sequencia__aceso', d.hoje && 'sequencia__hoje')}>
              {d.ativo ? <Flame size={17} /> : <Minus size={14} />}
              <small>{Number(d.dia.slice(8))}</small>
            </span>
          ) : (
            <i key={`fora-${i}`} />
          )
        )}
      </div>
      {atividade ? (
        <p>
          {calendario.ativos} de {calendario.dias} dias com o Pulso.
        </p>
      ) : null}
    </section>
  )
}
