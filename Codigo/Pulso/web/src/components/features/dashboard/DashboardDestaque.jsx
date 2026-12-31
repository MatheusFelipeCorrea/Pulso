import { ArrowDownLeft, ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { BarrasDoMes } from '@/components/tela/BarrasDoMes.jsx'
import { EscolherMes } from '@/components/tela/EscolherMes.jsx'

function Variacao({ variacao }) {
  if (variacao?.tipo !== 'percentual' || !variacao.valor) return null
  const subiu = variacao.valor > 0
  const Icone = subiu ? TrendingUp : TrendingDown
  return (
    <span className="heroi__selo">
      <Icone size={17} aria-hidden="true" />
      {formatPercent(Math.abs(variacao.valor))} {subiu ? 'acima' : 'abaixo'} do mês anterior
    </span>
  )
}

/** Disponível no mês, o que entrou e saiu, e o dia a dia. */
export function DashboardDestaque({ saldoTotal, fluxo, periodo, onChangePeriodo, loading }) {
  const hoje = format(new Date(), 'yyyy-MM-dd')
  const mes = format(parseISO(`${periodo}-01T12:00:00`), 'MMMM', { locale: ptBR })
  return (
    <section className="heroi inicio-destaque" aria-label="Resumo do mês" aria-busy={loading}>
      <div className="heroi__topo">
        <div>
          <p className="heroi__rotulo">Disponível no mês</p>
          {loading ? (
            <Skeleton width={260} height={56} />
          ) : (
            <p className="heroi__valor">{formatCurrency(Number(saldoTotal?.valor ?? 0))}</p>
          )}
          {loading ? null : <Variacao variacao={saldoTotal?.variacao} />}
          <p className="heroi__apoio">Soma dos seus saldos, sem a poupança</p>
        </div>
        <EscolherMes periodo={periodo} onChange={onChangePeriodo} disabled={loading} rotulo="Mês do resumo" />
      </div>

      <div className="heroi__numeros">
        <div className="numero">
          <span className="numero__icone numero__icone--entrou" aria-hidden="true">
            <ArrowDownLeft size={19} />
          </span>
          <span>
            <small>Entrou</small>
            <strong>{loading ? '…' : formatCurrency(Number(fluxo?.receitasTotal ?? 0))}</strong>
          </span>
        </div>
        <div className="numero">
          <span className="numero__icone numero__icone--saiu" aria-hidden="true">
            <ArrowUpRight size={19} />
          </span>
          <span>
            <small>Saiu</small>
            <strong>{loading ? '…' : formatCurrency(Number(fluxo?.despesasTotal ?? 0))}</strong>
          </span>
        </div>
        <Link to={`/reports?periodo=mes&mes=${periodo}`} className="btn-heroi inicio-destaque__relatorio">
          Ver relatório
        </Link>
      </div>

      <BarrasDoMes serie={fluxo?.serie} periodo={periodo} hoje={hoje} resumo={`Dia a dia de ${mes}`} />
    </section>
  )
}
