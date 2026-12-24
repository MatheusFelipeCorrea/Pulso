import { Link } from 'react-router-dom'
import { HandCoins } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'

const dataBr = (iso) => String(iso ?? '').split('-').reverse().join('/')

/** Resumo das dívidas em aberto (consulta). Os números vêm calculados do servidor. */
export function DebtSummaryCard({ dividas }) {
  if (!dividas?.itens?.length) return null
  return (
    <div className="chat-card" aria-label="Dívidas em aberto">
      <div className="chat-debt__totals">
        <div>
          <span className="chat-muted">Te devem</span>
          <strong className="chat-value--in">{formatCurrency(dividas.totalMeDevem)}</strong>
        </div>
        <div>
          <span className="chat-muted">Você deve</span>
          <strong className="chat-value--out">{formatCurrency(dividas.totalEuDevo)}</strong>
        </div>
      </div>
      <ul className="chat-debt__list">
        {dividas.itens.map((item, indice) => (
          <li key={`${item.pessoa}-${item.direcao}-${indice}`} className="chat-debt__item">
            <span className="chat-debt__icon" aria-hidden>
              <HandCoins size={16} />
            </span>
            <span className="chat-debt__who">
              {item.pessoa}
              <span className="chat-muted">
                {item.direcao === 'ME_DEVEM' ? ' deve a você' : ' — você deve'}
                {item.prazoDevolucao ? ` · até ${dataBr(item.prazoDevolucao)}` : ''}
              </span>
            </span>
            <strong>{formatCurrency(item.valorRestante)}</strong>
          </li>
        ))}
      </ul>
      {dividas.quantidade > dividas.itens.length ? (
        <p className="chat-muted">Mostrando {dividas.itens.length} de {dividas.quantidade}.</p>
      ) : null}
      <Link className="chat-link" to="/debts">
        Abrir dívidas
      </Link>
    </div>
  )
}
