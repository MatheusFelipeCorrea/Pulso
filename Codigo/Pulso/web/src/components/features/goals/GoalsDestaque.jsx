import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { calcProgressoMeta } from '@/utils/goalBalanceUtils.js'
import { DesenhoDaMeta } from './goalIcons.jsx'

const NA_LINHA = 5
const mesAno = (d) => format(d, 'MMM yy', { locale: ptBR })

/** Metas ativas com prazo pela frente, da mais perto para a mais longe, com a posição de 0 a 100. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function montarLinhaDoTempo(metas = [], hoje = new Date()) {
  const inicio = startOfDay(hoje)
  const futuras = metas
    .filter((m) => m.status === 'ATIVA' && m.prazo)
    .map((m) => ({ meta: m, dias: differenceInCalendarDays(parseISO(m.prazo), inicio) }))
    .filter((m) => m.dias >= 0)
    .sort((a, b) => a.dias - b.dias)
    .slice(0, NA_LINHA)
  const fim = Math.max(1, futuras.at(-1)?.dias ?? 0)
  return futuras.map(({ meta, dias }) => ({
    meta,
    posicao: Math.max(12, (dias / fim) * 100),
    parte: calcProgressoMeta(meta).percentual,
  }))
}

export function GoalsDestaque({ resumo, ativas, loading }) {
  const linha = montarLinhaDoTempo(ativas)
  const mensal = Number(resumo?.sugestaoMensal ?? 0)
  const { ativas: nAtivas = 0, todas = 0 } = resumo?.contadores ?? {}
  return (
    <section className="heroi metas-heroi" aria-label="Resumo das metas" aria-busy={loading || undefined}>
      <div className="metas-heroi__texto">
        <p className="heroi__rotulo">Guardado nas metas</p>
        {resumo ? (
          <p className="heroi__valor">{formatCurrency(Number(resumo.totalAcumulado))}</p>
        ) : (
          <Skeleton width={240} height={56} />
        )}
        <p className="heroi__apoio">
          de {formatCurrency(Number(resumo?.totalEmMetas ?? 0))}, contando {todas} {todas === 1 ? 'meta' : 'metas'}
        </p>
        {nAtivas ? (
          <p className="metas-heroi__mes">
            Pra chegar em tudo no prazo
            <strong>{formatCurrency(mensal)} por mês</strong>
          </p>
        ) : null}
      </div>
      {linha.length ? (
        <div className="metas-linha">
          <ul aria-label="Quando cada meta chega">
            {linha.map(({ meta, posicao, parte }) => (
              <li key={meta.id}>
                <p>
                  {meta.nome}, {format(parseISO(meta.prazo), "d 'de' MMMM", { locale: ptBR })}
                  <span className="sr-only">, {Math.round(parte)}% guardado</span>
                </p>
                <div aria-hidden="true" style={{ width: `${posicao}%` }}>
                  <i style={{ width: `${parte}%` }} />
                  <span>
                    <DesenhoDaMeta nome={meta.nome} size={17} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p className="metas-linha__eixo" aria-hidden="true">
            <span>hoje</span>
            <span>{mesAno(parseISO(linha.at(-1).meta.prazo))}</span>
          </p>
        </div>
      ) : null}
    </section>
  )
}
