import { Link } from 'react-router-dom'
import { differenceInCalendarDays, endOfMonth, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { EscolherMes } from '@/components/tela/EscolherMes.jsx'

/**
 * Compara o gasto com o tempo que já passou do mês. Em mês encerrado ou futuro não há ritmo.
 * `folgaPorDia` é o que dá pra gastar por dia, contando hoje.
 */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function calcularRitmo({ total, gasto, periodo, hoje = new Date() }) {
  if (format(hoje, 'yyyy-MM') !== periodo || !(total > 0)) return null
  const dias = endOfMonth(hoje).getDate()
  const parteDoMes = (hoje.getDate() / dias) * 100
  const previsto = (total * hoje.getDate()) / dias
  const faltam = differenceInCalendarDays(endOfMonth(hoje), hoje) + 1
  return {
    parteDoMes,
    diferenca: gasto - previsto,
    faltam,
    folgaPorDia: Math.max(0, total - gasto) / faltam,
  }
}

export function BudgetResumo({ resumo, renda = 0, periodo, onChangePeriodo, loading }) {
  const total = Number(resumo?.orcamentoTotal ?? 0)
  const gasto = Number(resumo?.gastoTotal ?? 0)
  const resto = Number(resumo?.restanteTotal ?? 0)
  const parte = Number(resumo?.percentualUsado ?? 0)
  const ritmo = calcularRitmo({ total, gasto, periodo })
  const passou = resto < 0
  const mes = format(parseISO(`${periodo}-01T12:00:00`), 'MMMM', { locale: ptBR })

  return (
    <section className="heroi orc-resumo" aria-label="Resumo do orçamento" aria-busy={loading || undefined}>
      <div className="heroi__topo">
        <div>
          <p className="heroi__rotulo">{passou ? 'Passou do orçamento' : 'Ainda dá pra gastar'}</p>
          {loading ? (
            <Skeleton width={250} height={56} />
          ) : (
            <p className="heroi__valor">{formatCurrency(Math.abs(resto))}</p>
          )}
          <p className="heroi__apoio">
            {ritmo && !passou && total
              ? `${formatCurrency(ritmo.folgaPorDia)} por dia até o fim de ${mes}`
              : `Em ${mes}`}
          </p>
        </div>
        <EscolherMes periodo={periodo} onChange={onChangePeriodo} futuro disabled={loading} />
      </div>

      <div
        className="orc-ritmo"
        role="progressbar"
        aria-label="Quanto do orçamento já foi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.round(parte))}
        aria-valuetext={`${formatPercent(parte)} usado`}
      >
        <span style={{ width: `${Math.min(100, Math.max(0, parte))}%` }} data-passou={passou || undefined} />
        {ritmo ? <i style={{ left: `${ritmo.parteDoMes}%` }} /> : null}
      </div>
      <div className="orc-resumo__pe">
        <p>
          <b>{formatCurrency(gasto)}</b> de {formatCurrency(total)}, {formatPercent(parte)}
        </p>
        {ritmo && total && !passou ? (
          <p>
            {ritmo.diferenca > 0
              ? `${formatCurrency(ritmo.diferenca)} à frente do dia de hoje, o risquinho na barra`
              : `${formatCurrency(-ritmo.diferenca)} abaixo do dia de hoje, o risquinho na barra`}
          </p>
        ) : null}
        {resumo?.orcamentoExcedeRenda ? (
          <p role="status">
            Seus limites somam {formatCurrency(total)}, mais que a sua renda de {formatCurrency(renda)}.
          </p>
        ) : null}
        {!loading && !renda ? (
          <p>
            <Link to="/settings/receitas">Conta sua renda</Link> pra eu comparar com os limites.
          </p>
        ) : null}
      </div>
    </section>
  )
}
