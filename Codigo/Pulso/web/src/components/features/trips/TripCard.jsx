import { Link } from 'react-router-dom'
import { ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'
import { CurrencyFlag } from './CurrencyFlag.jsx'
import { diaPorExtenso, diasPraIr, falarFalta } from './falasDaViagem.js'
import { usePaisagem } from './usePaisagem.js'

export function TripCard({ viagem, onEdit, onDelete }) {
  const paisagem = usePaisagem(viagem)
  const nome = formatTripDestinationDisplay(viagem.destino, viagem.destinoMeta)
  const { meta } = viagem
  const gastos = viagem.despesas?.length ?? viagem.quantidadeDespesas ?? 0

  return (
    <Cartaz
      as="li"
      claro
      className="viagem"
      {...paisagem}
      icone={<CurrencyFlag code={viagem.moeda} size={26} />}
      nome={nome}
      aviso={falarFalta(diasPraIr(viagem.dataPrevista))}
      canto={
        <span className="cartaz__acoes">
          <Tooltip content="Editar" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Editar viagem ${nome}`}
              icon={<Pencil size={18} />}
              onClick={() => onEdit?.(viagem)}
            />
          </Tooltip>
          <Tooltip content="Excluir" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Excluir viagem ${nome}`}
              icon={<Trash2 size={18} />}
              onClick={() => onDelete?.(viagem)}
            />
          </Tooltip>
        </span>
      }
      rodape={
        <Link className="viagem__abrir" to={`/trips/${viagem.id}`}>
          Ver viagem<span className="sr-only"> para {nome}</span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      }
    >
      <p className="cartaz__dica">{diaPorExtenso(viagem.dataPrevista)}</p>
      {meta ? (
        <div className="viagem__meta">
          <ProgressBar value={Number(meta.valorAtual)} max={Number(meta.valorAlvo)} size="md" />
          <p>
            <span>{formatCurrency(Number(meta.valorAtual))} guardados</span>
            <b>{formatCurrency(Number(meta.valorAlvo))}</b>
          </p>
        </div>
      ) : null}
      <p className="viagem__plano">
        {gastos ? `${gastos} ${gastos === 1 ? 'gasto previsto' : 'gastos previstos'}` : 'Nenhum gasto previsto ainda'}
        {/* total em reais sem cotação seria pela metade (PULSO-TASK-215) */}
        {gastos ? <b>{viagem.cotacaoIndisponivel ? 'Sem cotação' : formatCurrency(Number(viagem.totalBrl))}</b> : null}
      </p>
    </Cartaz>
  )
}
