import { ArrowDownRight, ArrowUpRight, FileText, Wallet } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from '../InsightCard.jsx'
import { textoVariacao } from '@/utils/insightUtils.js'

function Indicador({ rotulo, valor, variacao, tom, icone }) {
  return (
    <div className={`insights-kpi insights-kpi--${tom}`}>
      <span className="insights-kpi__icon" aria-hidden>
        {icone}
      </span>
      <div>
        <span className="insights-kpi__label">{rotulo}</span>
        <strong className="insights-kpi__value">{formatCurrency(valor)}</strong>
        {variacao ? <span className="insights-kpi__hint">{variacao}</span> : null}
      </div>
    </div>
  )
}

/** Receitas, despesas e saldo do mês. A leitura em texto fica no bloco de análise. */
export function MonthlySummary({ resumo }) {
  if (!resumo) return null
  return (
    <InsightCard
      title="Números do mês"
      subtitle="Receitas, despesas e saldo usados na análise"
      icon={<FileText size={18} />}
      tone="primary"
      className="insights-area--summary"
    >
      <div className="insights-kpis">
        <Indicador
          rotulo="Receitas"
          valor={resumo.receitas}
          variacao={textoVariacao(resumo.variacaoReceitas)}
          tom="income"
          icone={<ArrowUpRight size={18} />}
        />
        <Indicador
          rotulo="Despesas"
          valor={resumo.despesas}
          variacao={textoVariacao(resumo.variacaoDespesas)}
          tom="expense"
          icone={<ArrowDownRight size={18} />}
        />
        <Indicador
          rotulo="Saldo"
          valor={resumo.saldo}
          tom={resumo.saldo < 0 ? 'expense' : 'balance'}
          icone={<Wallet size={18} />}
        />
      </div>
    </InsightCard>
  )
}
