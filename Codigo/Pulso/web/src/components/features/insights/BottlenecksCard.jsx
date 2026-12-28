import { AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'
import { percentualDaRenda, rendaDoPainel, textoPercentual } from '@/utils/insightUtils.js'

/** Gargalos: o que mais pesa na renda, o que fugiu da média e as cobranças que se repetem. */
export function BottlenecksCard({ painel }) {
  const renda = rendaDoPainel(painel)
  const categorias = [...(painel?.categorias ?? [])]
    .filter((c) => c.atual > 0)
    .map((c) => ({
      ...c,
      daRenda: c.percentualDaRenda ?? percentualDaRenda(c.atual, renda.valor),
    }))
    .sort((a, b) => (b.daRenda ?? 0) - (a.daRenda ?? 0))
    .slice(0, 4)

  const assinaturas = painel?.assinaturas?.itens ?? []
  const totalAssinaturas = painel?.assinaturas?.totalMensal ?? 0
  const pctAssinaturas = percentualDaRenda(totalAssinaturas, renda.valor)

  return (
    <InsightCard
      title="Gastos que pesam e passam despercebidos"
      subtitle="O que mais comeu a renda, o que saiu do seu costume e o que se repete"
      icon={<AlertTriangle size={18} />}
      tone="amber"
      className="insights-area--bottlenecks"
    >
      {categorias.length ? (
        <ul className="insights-gargalos">
          {categorias.map((c) => {
            const acima = c.variacaoMedia != null && c.variacaoMedia >= 15
            return (
              <li key={c.categoriaId ?? c.nome}>
                <div>
                  <strong>{c.nome}</strong>
                  <span>
                    {textoPercentual(c.daRenda)} da renda
                    {acima ? ` · ${Math.round(c.variacaoMedia)}% acima da sua média` : ''}
                  </span>
                </div>
                <strong>{formatCurrency(c.atual)}</strong>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="insights-muted">Sem gastos para apontar gargalo neste mês.</p>
      )}

      {totalAssinaturas > 0 ? (
        <p className="insights-gargalos__note">
          Assinaturas e cobranças recorrentes somam {formatCurrency(totalAssinaturas)}
          {pctAssinaturas != null ? ` — ${textoPercentual(pctAssinaturas)} da renda` : ''}.
          {assinaturas[0] ? ` A maior é ${assinaturas[0].nome}.` : ''}
        </p>
      ) : null}
    </InsightCard>
  )
}
