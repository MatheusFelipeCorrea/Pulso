import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeftRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { getResourceConfig } from '@/components/tela/recursos.js'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

const quando = (iso) => {
  const data = parseISO(iso)
  const dias = differenceInCalendarDays(new Date(), data)
  if (dias === 0) return 'Hoje'
  if (dias === 1) return 'Ontem'
  return format(data, "d 'de' MMM", { locale: ptBR })
}

function Transacao({ tx }) {
  const transferencia = tx.tipo === 'TRANSFERENCIA'
  const receita = tx.tipo === 'RECEITA'
  const valor = formatCurrency(Math.abs(Number(tx.valor)))
  const recurso = tx.recurso ? getResourceConfig(tx.recurso).label.toLowerCase() : null
  return (
    <Linha
      as="li"
      icone={
        <Tile cor={transferencia ? 'azul' : (tx.categoria?.cor ?? 'roxo')}>
          {transferencia ? <ArrowLeftRight size={18} /> : resolveBadgeIcon(tx.categoria?.icone ?? 'Tag', { size: 18 })}
        </Tile>
      }
      nome={tx.descricao || (transferencia ? 'Transferência entre contas' : tx.categoria?.nome) || 'Sem descrição'}
      apoio={[quando(tx.data), transferencia ? 'transferência' : recurso].filter(Boolean).join(', ')}
      valor={receita ? `+ ${valor}` : transferencia ? valor : `− ${valor}`}
      tom={receita ? 'entrou' : undefined}
    />
  )
}

export function DashboardRecentTransactions({ transacoes = [], loading }) {
  return (
    <Quadro
      titulo="Últimas transações"
      acao={
        <Link to="/transactions" className="link-tela">
          Ver todas
        </Link>
      }
    >
      {loading ? (
        [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={46} />)
      ) : transacoes.length === 0 ? (
        <p className="vazio-curto">Nada anotado neste mês ainda.</p>
      ) : (
        <ul className="inicio-lista" tabIndex={0} aria-label={`${transacoes.length} transações recentes`}>
          {transacoes.map((tx) => (
            <Transacao key={tx.id} tx={tx} />
          ))}
        </ul>
      )}
    </Quadro>
  )
}
