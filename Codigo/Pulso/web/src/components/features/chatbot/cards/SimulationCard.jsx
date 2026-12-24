import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { ROTULO_VEREDITO } from '@/utils/chatbotUtils.js'

const ICONE = { CABE: CircleCheck, APERTADO: TriangleAlert, NAO_CABE: CircleX, SEM_BASE: TriangleAlert }

const percentual = (valor) => (valor == null ? '—' : `${String(valor).replace('.', ',')}%`)

/** Resultado da simulação de compra: a conta é do servidor (RN-185); aqui só se apresenta. */
export function SimulationCard({ simulacao }) {
  if (!simulacao) return null
  const Icone = ICONE[simulacao.veredito] ?? TriangleAlert
  const semBase = simulacao.veredito === 'SEM_BASE'

  return (
    <div className={`chat-card chat-sim chat-sim--${simulacao.veredito.toLowerCase()}`} aria-label="Simulação de compra">
      <div className="chat-sim__verdict">
        <Icone size={20} aria-hidden />
        <strong>{ROTULO_VEREDITO[simulacao.veredito] ?? 'Simulação'}</strong>
      </div>
      {semBase ? null : (
        <dl className="chat-sim__grid">
          <div>
            <dt>Compra</dt>
            <dd>
              {simulacao.parcelas > 1
                ? `${simulacao.parcelas}x de ${formatCurrency(simulacao.parcela)}`
                : `À vista ${formatCurrency(simulacao.valor)}`}
            </dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{formatCurrency(simulacao.total)}</dd>
          </div>
          {simulacao.jurosTotal > 0 ? (
            <div>
              <dt>Juros</dt>
              <dd>{formatCurrency(simulacao.jurosTotal)}</dd>
            </div>
          ) : null}
          <div>
            <dt>Sobra mensal</dt>
            <dd>{formatCurrency(simulacao.sobraMensal)}</dd>
          </div>
          <div>
            <dt>Parcela na sobra</dt>
            <dd>{percentual(simulacao.percentualDaSobra)}</dd>
          </div>
          <div>
            <dt>Comprometimento da renda</dt>
            <dd>{percentual(simulacao.comprometimento)}</dd>
          </div>
        </dl>
      )}
    </div>
  )
}
