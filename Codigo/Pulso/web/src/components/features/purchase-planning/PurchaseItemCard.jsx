import { useState } from 'react'
import { CircleAlert, CircleCheck, ExternalLink, Link2, Pencil, Trash2, Unlink } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import {
  capitalizeNomeItem,
  COMPROMETIMENTO_NIVEL,
  formatComprometimentoPercentual,
  PRIORIDADE_LABELS,
} from '@/utils/purchasePlanningUtils.js'
import { getSafeHttpUrl } from '@/utils/safeExternalUrl.js'
import { desenhoDoItem, falarQuando } from './fila.js'

export function PurchaseItemCard({
  item,
  naFila,
  sobraMensal = 0,
  onLinkGoal,
  onUnlinkGoal,
  onBuy,
  onEdit,
  onDelete,
  buying = false,
  unlinking = false,
}) {
  const [semFoto, setSemFoto] = useState(null)
  const { meta } = item
  const nome = capitalizeNomeItem(item.nome)
  const link = getSafeHttpUrl(item.linkProduto)
  const foto = item.imagemUrl && semFoto !== item.imagemUrl ? item.imagemUrl : null

  return (
    <Cartaz
      as="li"
      claro
      className="desejo"
      cena={desenhoDoItem(item)}
      foto={foto}
      onFotoErro={() => setSemFoto(item.imagemUrl)}
      nome={nome}
      selo={
        PRIORIDADE_LABELS[item.prioridade] ? `Prioridade ${PRIORIDADE_LABELS[item.prioridade].toLowerCase()}` : null
      }
      aviso={naFila && naFila.daqui !== null ? falarQuando(naFila) : null}
      canto={
        <span className="cartaz__acoes">
          <Tooltip content="Editar" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Editar ${nome}`}
              icon={<Pencil size={18} />}
              onClick={() => onEdit?.(item)}
            />
          </Tooltip>
          <Tooltip content="Excluir" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Excluir ${nome}`}
              icon={<Trash2 size={18} />}
              onClick={() => onDelete?.(item)}
            />
          </Tooltip>
        </span>
      }
      rodape={
        <>
          <Button
            variant="outline"
            leftIcon={meta ? <Unlink size={18} /> : <Link2 size={18} />}
            loading={unlinking}
            onClick={() => (meta ? onUnlinkGoal : onLinkGoal)?.(item)}
          >
            {meta ? 'Desvincular meta' : 'Vincular meta'}
          </Button>
          <Button leftIcon={<CircleCheck size={18} />} loading={buying} onClick={() => onBuy?.(item)}>
            Comprei!
          </Button>
        </>
      }
    >
      <div>
        <strong className="cartaz__valor">{formatCurrency(Number(item.valorEstimado))}</strong>
        {item.categoriaLabel ?? item.categoria}
      </div>
      {meta ? (
        <div className="desejo__meta">
          <span>
            Juntando em <b>{meta.nome}</b>
          </span>
          <ProgressBar value={Number(meta.valorAtual)} max={Number(meta.valorAlvo)} size="md" aria-label={`Guardado na meta ${meta.nome}`} />
          <span>
            {formatCurrency(Number(meta.valorAtual))} de {formatCurrency(Number(meta.valorAlvo))}
          </span>
        </div>
      ) : null}
      {item.simulacoes?.length ? (
        <ul className="desejo__parcelas" aria-label={`Parcelando ${nome}`}>
          {item.simulacoes.map((s) => {
            // parcela maior que a sobra do mês não pode parecer aprovada
            const naoCabe = Number(s.parcela) > Number(sobraMensal)
            const bom = !naoCabe && s.nivel === COMPROMETIMENTO_NIVEL.SAUDAVEL
            return (
              <li key={s.parcelas} data-bom={bom || undefined}>
                {bom ? <CircleCheck size={17} aria-hidden="true" /> : <CircleAlert size={17} aria-hidden="true" />}
                <span>
                  <b>
                    {s.parcelas}x de {formatCurrency(Number(s.parcela))}
                  </b>
                  {formatComprometimentoPercentual(s.percentual)} da renda
                  {naoCabe ? ', mais do que costuma sobrar' : ''}
                </span>
              </li>
            )
          })}
        </ul>
      ) : null}
      {item.observacoes ? <p className="nota-solta">{item.observacoes}</p> : null}
      {link ? (
        <a className="link-tela" href={link} target="_blank" rel="noopener noreferrer">
          Ver produto <ExternalLink size={15} aria-hidden="true" />
        </a>
      ) : null}
    </Cartaz>
  )
}
