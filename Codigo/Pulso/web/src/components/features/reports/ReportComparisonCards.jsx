import { ArrowDownRight, ArrowUpRight, Info, Minus, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercentual, tomVariacao } from '@/utils/reportUtils.js'

const CARDS = [
  { key: 'receitas', label: 'Receitas', icon: TrendingUp, modifier: 'income' },
  { key: 'despesas', label: 'Despesas', icon: TrendingDown, modifier: 'expense', inverso: true },
  { key: 'saldo', label: 'Resultado', icon: Wallet, modifier: 'balance' },
]

function textoVariacao(item, isSaldo) {
  const atual = Number(item.atual)
  if (isSaldo) {
    const diff = Number(item.variacaoValor)
    if (diff === 0) return 'Sem variação'
    return `${diff > 0 ? '+' : '−'}${formatCurrency(Math.abs(diff))}`
  }
  if (item.variacaoPercentual == null) return atual > 0 ? 'Novo' : 'Sem variação'
  if (item.variacaoPercentual === 0) return 'Sem variação'
  return formatPercentual(item.variacaoPercentual, { sinal: true })
}

function ComparisonCard({ config, item, anteriorRotulo }) {
  const isSaldo = config.key === 'saldo'
  const base = isSaldo ? Number(item.variacaoValor) : item.variacaoPercentual
  const tom = tomVariacao(base, { inverso: config.inverso })
  const Icon = config.icon
  const Seta = base > 0 ? ArrowUpRight : base < 0 ? ArrowDownRight : Minus
  const descricao = `${config.label}: ${formatCurrency(Number(item.atual))}, ${textoVariacao(item, isSaldo)} em relação a ${anteriorRotulo}`

  return (
    <article className={`reports-compare-card reports-compare-card--${config.modifier}`} aria-label={descricao}>
      <div className="reports-compare-card__top">
        <span className="reports-compare-card__icon" aria-hidden>
          <Icon size={18} />
        </span>
        <span className="reports-compare-card__label">{config.label}</span>
        <Tooltip content={`Comparado com ${anteriorRotulo} (${formatCurrency(Number(item.anterior))})`}>
          <span className="reports-compare-card__info" tabIndex={0} aria-label={`Comparado com ${anteriorRotulo}`}>
            <Info size={14} />
          </span>
        </Tooltip>
      </div>
      <strong className="reports-compare-card__value">{formatCurrency(Number(item.atual))}</strong>
      <div className="reports-compare-card__footer">
        <span className={`reports-variation reports-variation--${tom}`}>
          <Seta size={14} aria-hidden />
          {textoVariacao(item, isSaldo)}
        </span>
        <span className="reports-compare-card__caption">vs {anteriorRotulo}</span>
      </div>
    </article>
  )
}

export function ReportComparisonCards({ comparativo, periodo }) {
  if (!comparativo) return null
  const anteriorRotulo = periodo?.anterior?.rotulo ?? 'período anterior'

  return (
    <div className="reports-compare" role="group" aria-label="Comparativo com o período anterior">
      {CARDS.map((config) => (
        <ComparisonCard
          key={config.key}
          config={config}
          item={comparativo[config.key]}
          anteriorRotulo={anteriorRotulo}
        />
      ))}
    </div>
  )
}
