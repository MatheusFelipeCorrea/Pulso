import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Linha } from '@/components/tela/Linha.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'

/** Dívidas em aberto. Os números vêm prontos do servidor. */
export function DebtSummaryCard({ dividas }) {
  if (!dividas?.itens?.length) return null
  return (
    <div className="chat-cartao" role="group" aria-label="Dívidas em aberto">
      <dl className="chat-numeros">
        <div>
          <dt>Te devem</dt>
          <dd>{formatCurrency(dividas.totalMeDevem)}</dd>
        </div>
        <div>
          <dt>Você deve</dt>
          <dd>{formatCurrency(dividas.totalEuDevo)}</dd>
        </div>
      </dl>
      <ul>
        {dividas.itens.map((item, indice) => (
          <Linha
            key={`${item.pessoa}-${item.direcao}-${indice}`}
            as="li"
            icone={<Avatar name={item.pessoa} fallback="color" />}
            nome={item.pessoa}
            apoio={[
              item.direcao === 'ME_DEVEM' ? 'Te deve' : 'Você deve',
              item.prazoDevolucao && `até ${format(parseISO(item.prazoDevolucao), "d 'de' MMMM", { locale: ptBR })}`,
            ]
              .filter(Boolean)
              .join(', ')}
            valor={formatCurrency(item.valorRestante)}
          />
        ))}
      </ul>
      {dividas.quantidade > dividas.itens.length ? (
        <p className="ds-dica">
          Aqui vão {dividas.itens.length} de {dividas.quantidade}.
        </p>
      ) : null}
      <Link className="link-tela" to="/debts">
        Abrir dívidas
      </Link>
    </div>
  )
}
