import { Link, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { formatPercent } from '@/utils/formatPercent.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { escolherCena } from '@/components/illustrations/cenas.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import { formatGoalDeadlineLabel } from '@/utils/goalStatusUtils.js'

function Meta({ meta }) {
  const parte = Math.min(100, Math.max(0, Math.round(Number(meta.progresso ?? meta.percentual) || 0)))
  const prazo = formatGoalDeadlineLabel(meta)
  return (
    <li>
      <Link to="/goals" className="meta-mini">
        <Cena id={escolherCena(meta.nome) ?? 'reserva'} className="meta-mini__cena" />
        <span className="meta-mini__corpo">
          <strong>{meta.nome}</strong>
          <span className="meta-mini__barra" aria-hidden="true">
            <i style={{ width: `${parte}%` }} />
          </span>
          <span className="meta-mini__valores">
            <b>{formatCurrency(Number(meta.valorAtual ?? 0))}</b> de {formatCurrency(Number(meta.valorAlvo ?? 0))}
            <em>{formatPercent(parte)}</em>
          </span>
          {prazo ? <small>{prazo}</small> : null}
        </span>
      </Link>
    </li>
  )
}

export function DashboardActiveGoals({ metas = [], loading }) {
  const navigate = useNavigate()
  return (
    <Quadro
      titulo="Metas"
      acao={
        <Link to="/goals" className="link-tela">
          Ver todas
        </Link>
      }
    >
      {loading ? (
        <Skeleton variant="card" height={190} />
      ) : metas.length === 0 ? (
        <div className="inicio-sem-meta">
          <p className="vazio-curto">Você ainda não tem meta. Que tal começar uma?</p>
          <Button variant="secondary" leftIcon={<Plus size={18} />} onClick={() => navigate('/goals')}>
            Criar meta
          </Button>
        </div>
      ) : (
        <ul className="metas-mini">
          {metas.map((meta) => (
            <Meta key={meta.id} meta={meta} />
          ))}
        </ul>
      )}
    </Quadro>
  )
}
