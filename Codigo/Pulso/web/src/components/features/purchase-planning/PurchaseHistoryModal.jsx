import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CircleCheck, ExternalLink, Flag, Heart, Receipt } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Sacola } from '@/components/illustrations/desenhos/Sacola.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { capitalizeNomeItem, PRIORIDADE_LABELS } from '@/utils/purchasePlanningUtils.js'
import { getSafeHttpUrl } from '@/utils/safeExternalUrl.js'

const dia = (iso) => (iso ? format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : null)

export function PurchaseHistoryModal({ open, onClose, item }) {
  if (!item) return null
  const link = getSafeHttpUrl(item.linkProduto)
  const passos = [
    { id: 'criado', Icone: Heart, cor: 'rosa', nome: 'Entrou na lista', apoio: dia(item.criadoEm) },
    {
      id: 'comprado',
      Icone: CircleCheck,
      cor: 'verde',
      nome: 'Você comprou',
      apoio: [
        dia(item.compradoEm),
        item.diasNaLista != null ? `${item.diasNaLista} ${item.diasNaLista === 1 ? 'dia' : 'dias'} depois` : null,
      ]
        .filter(Boolean)
        .join(', '),
    },
    item.transacao && {
      id: 'transacao',
      Icone: Receipt,
      cor: 'azul',
      nome: 'Virou despesa',
      apoio: `${dia(item.transacao.data)}, em ${item.transacao.recursoLabel}`,
      valor: formatCurrency(Number(item.transacao.valor)),
    },
    item.meta && {
      id: 'meta',
      Icone: Flag,
      cor: 'indigo',
      nome: item.meta.nome,
      apoio: `Meta com ${formatCurrency(Number(item.meta.valorAtual))} de ${formatCurrency(Number(item.meta.valorAlvo))}`,
    },
  ].filter(Boolean)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{ titulo: capitalizeNomeItem(item.nome), texto: item.categoriaLabel, cor: 'laranja', desenho: <Sacola /> }}
    >
      <CorpoDaJanela
        rodape={
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <p className="desejo-historico">
          <strong>{formatCurrency(Number(item.valorEstimado))}</strong>
          {PRIORIDADE_LABELS[item.prioridade]
            ? `Era prioridade ${PRIORIDADE_LABELS[item.prioridade].toLowerCase()}`
            : null}
        </p>
        <ol>
          {passos.map(({ id, Icone, cor, ...linha }) => (
            <Linha
              key={id}
              as="li"
              icone={
                <Tile cor={cor}>
                  <Icone size={19} />
                </Tile>
              }
              {...linha}
            />
          ))}
        </ol>
        {item.observacoes ? <p className="desejo__nota">{item.observacoes}</p> : null}
        {link ? (
          <a className="link-tela" href={link} target="_blank" rel="noopener noreferrer">
            Ver produto <ExternalLink size={15} aria-hidden="true" />
          </a>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
