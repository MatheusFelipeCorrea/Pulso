import { Check, Flag, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { calcProgressoMeta } from '@/utils/goalBalanceUtils.js'
import { formatGoalDeadlineLabel, getGoalInsight } from '@/utils/goalStatusUtils.js'
import { aparenciaDaMeta, DesenhoDaMeta } from './goalIcons.jsx'

function Acao({ nome, meta, Icone, onClick }) {
  return (
    <Tooltip content={nome} bare>
      <IconButton
        variant="ghost"
        size="sm"
        ariaLabel={`${nome} ${meta.nome}`}
        icon={<Icone size={18} />}
        onClick={() => onClick?.(meta)}
      />
    </Tooltip>
  )
}

/** Meta ativa em cartaz; pausada ou realizada em faixa curta. */
export function GoalCard({ meta, onContribution, onEdit, onPause, onResume, onDelete }) {
  const status = meta.status ?? 'ATIVA'
  const { cena, cor } = aparenciaDaMeta(meta)
  const { valorAtual, valorAlvo, valorRestante, percentual } = calcProgressoMeta(meta)

  if (status !== 'ATIVA') {
    const feita = status === 'CONCLUIDA'
    return (
      <li className={`ds-card meta-curta${feita ? ' meta-curta--feita' : ''}`}>
        <Cena id={cena} />
        <div>
          <h3>{meta.nome}</h3>
          <p>
            {feita
              ? `${formatCurrency(valorAlvo)}. ${formatGoalDeadlineLabel(meta)}`
              : `Pausada com ${formatCurrency(valorAtual)} de ${formatCurrency(valorAlvo)}`}
          </p>
        </div>
        <span className="meta-curta__acoes">
          {feita ? (
            <>
              <Acao nome="Ver o que guardou em" meta={meta} Icone={Pencil} onClick={onEdit} />
              <i className="meta-curta__ok">
                <Check size={18} aria-hidden="true" />
              </i>
            </>
          ) : (
            <>
              <Acao nome="Editar" meta={meta} Icone={Pencil} onClick={onEdit} />
              <Acao nome="Excluir" meta={meta} Icone={Trash2} onClick={onDelete} />
              <Button variant="outline" size="sm" leftIcon={<Play size={16} />} onClick={() => onResume?.(meta)}>
                Retomar
              </Button>
            </>
          )}
        </span>
      </li>
    )
  }

  return (
    <Cartaz
      as="li"
      className="meta"
      cena={cena}
      cor={cor}
      parte={percentual}
      icone={<DesenhoDaMeta nome={meta.nome} size={18} />}
      nome={meta.nome}
      selo={`${Math.round(percentual)}%`}
      canto={
        <span className="cartaz__acoes">
          <Acao nome="Editar" meta={meta} Icone={Pencil} onClick={onEdit} />
          <Acao nome="Pausar" meta={meta} Icone={Pause} onClick={onPause} />
          <Acao nome="Excluir" meta={meta} Icone={Trash2} onClick={onDelete} />
        </span>
      }
      rodape={
        <>
          <span className={meta.vencida ? 'meta__prazo meta__prazo--passou' : 'meta__prazo'}>
            <Flag size={15} aria-hidden="true" />
            {formatGoalDeadlineLabel(meta)}
          </span>
          <button type="button" className="btn-heroi btn-heroi--claro" onClick={() => onContribution?.(meta)}>
            <Plus size={18} aria-hidden="true" />
            Guardar<span className="sr-only"> em {meta.nome}</span>
          </button>
        </>
      }
    >
      <div>
        {valorRestante > 0 ? (
          <>
            Faltam
            <strong className="cartaz__valor">{formatCurrency(valorRestante)}</strong>
          </>
        ) : (
          <strong className="cartaz__valor">Juntou tudo</strong>
        )}
        {formatCurrency(valorAtual)} de {formatCurrency(valorAlvo)}
      </div>
      <p className="cartaz__dica">{getGoalInsight(meta)}</p>
    </Cartaz>
  )
}
