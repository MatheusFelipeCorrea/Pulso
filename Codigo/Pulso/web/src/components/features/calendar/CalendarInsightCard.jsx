import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, List } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatPercent } from '@/utils/formatPercent.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'

/** Comparação com o mês anterior, do jeito que a API manda. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function textoDaVariacao(variacao) {
  const v = typeof variacao === 'number' ? { tipo: variacao ? 'percentual' : 'igual', valor: variacao } : variacao
  const mais = v?.valor > 0
  switch (v?.tipo) {
    case 'igual':
      return 'igual ao mês anterior'
    case 'sem_base':
      return 'nada no mês anterior'
    case 'valor_novo':
      return `${formatCurrency(v.valor)} a mais que antes`
    case 'percentual':
      return `${formatPercent(Math.abs(v.valor))} ${mais ? 'a mais' : 'a menos'} que antes`
    case 'contagem':
      return `${Math.abs(v.valor)} ${mais ? 'a mais' : 'a menos'} que antes`
    default:
      return null
  }
}

export function CalendarInsightCard({ resumo, loading, monthDate }) {
  if (loading && !resumo) return <Skeleton variant="card" height={150} />
  const mes = monthDate ? format(monthDate, 'MMMM', { locale: ptBR }) : 'mês'
  const numeros = [
    {
      nome: 'Entrou',
      valor: formatCurrency(resumo?.receitasTotal ?? 0),
      v: resumo?.variacaoReceitas,
      Icone: ArrowDownLeft,
      tom: 'entrou',
    },
    {
      nome: 'Saiu',
      valor: formatCurrency(resumo?.despesasTotal ?? 0),
      v: resumo?.variacaoDespesas,
      Icone: ArrowUpRight,
      tom: 'saiu',
    },
    { nome: 'Transações', valor: resumo?.totalTransacoes ?? 0, v: resumo?.variacaoTransacoes, Icone: List },
  ]
  return (
    <section className="heroi cal-resumo" aria-label={`Resumo de ${mes}`}>
      <div>
        <p className="heroi__rotulo">Resultado de {mes}</p>
        <p className="heroi__valor">{formatCurrency(resumo?.saldo ?? 0)}</p>
        <p className="heroi__apoio">{textoDaVariacao(resumo?.variacaoSaldo)}</p>
      </div>
      <div className="heroi__numeros">
        {numeros.map(({ nome, valor, v, Icone, tom }) => (
          <div key={nome} className="numero">
            <span className={`numero__icone${tom ? ` numero__icone--${tom}` : ''}`} aria-hidden="true">
              <Icone size={19} />
            </span>
            <span>
              <small>{nome}</small>
              <strong>{valor}</strong>
              <small>{textoDaVariacao(v)}</small>
            </span>
          </div>
        ))}
      </div>
      <Link to="/insights" className="btn-heroi">
        Ver os insights do mês
      </Link>
    </section>
  )
}
