import { CalendarClock } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { InsightCard } from './InsightCard.jsx'

const CONFIANCA = {
  alta: 'Confiança alta: já passou da metade do mês.',
  media: 'Confiança média: o mês ainda está no começo.',
  baixa: 'Confiança baixa: poucos dias de dados, a previsão pode mudar bastante.',
}

/** Previsão de fechamento do mês corrente: ritmo de gastos variáveis + assinaturas pendentes. */
export function ForecastCard({ previsao }) {
  if (!previsao) return null
  const negativo = previsao.resultadoPrevisto < 0
  return (
    <InsightCard
      title="Como o mês deve fechar"
      subtitle={`Faltam ${previsao.diasRestantes} ${previsao.diasRestantes === 1 ? 'dia' : 'dias'} para o fim do mês`}
      icon={<CalendarClock size={18} />}
      className="insights-area--forecast"
      actions={
        <Tooltip content={CONFIANCA[previsao.confianca]} position="left">
          <span className={`insights-confidence insights-confidence--${previsao.confianca}`}>
            Confiança {previsao.confianca}
          </span>
        </Tooltip>
      }
    >
      <dl className="insights-forecast">
        <div>
          <dt>Despesas até hoje</dt>
          <dd>{formatCurrency(previsao.despesasAteHoje)}</dd>
        </div>
        <div>
          <dt>Despesas previstas no mês</dt>
          <dd>{formatCurrency(previsao.despesasPrevistas)}</dd>
        </div>
        <div>
          <dt>Receitas previstas</dt>
          <dd>{formatCurrency(previsao.receitasPrevistas)}</dd>
        </div>
        <div className={`insights-forecast__result insights-forecast__result--${negativo ? 'neg' : 'pos'}`}>
          <dt>Resultado previsto do mês</dt>
          <dd>{formatCurrency(previsao.resultadoPrevisto)}</dd>
        </div>
      </dl>
      {previsao.assinaturasPendentes > 0 ? (
        <p className="insights-note">
          Inclui {formatCurrency(previsao.assinaturasPendentes)} de assinaturas que ainda devem ser cobradas neste mês.
        </p>
      ) : null}
      <p className="insights-note">Saldo previsto no fim do mês: {formatCurrency(previsao.saldoPrevistoFimMes)}.</p>
    </InsightCard>
  )
}
