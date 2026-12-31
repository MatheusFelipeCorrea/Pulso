import { Link } from 'react-router-dom'
import {
  Bus,
  ChevronRight,
  ExternalLink,
  ListChecks,
  Pencil,
  Plane,
  Plus,
  StickyNote,
  TrainFront,
  Trash2,
} from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { aparenciaDaMeta, DesenhoDaMeta } from '@/components/features/goals/goalIcons.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import { calcProgressoMeta } from '@/utils/goalBalanceUtils.js'
import { getSafeHttpUrl } from '@/utils/safeExternalUrl.js'
import { buildCategoryBreakdown, formatExpenseValues } from '@/utils/tripDetailUtils.js'
import {
  getTripExpenseCategoryColor,
  getTripExpenseCategoryIcon,
  TRIP_EXPENSE_CATEGORY_MAP,
} from '@/utils/tripExpenseCategories.js'

export function IconeDoGasto({ categoria, tamanho = 40 }) {
  const Icone = getTripExpenseCategoryIcon(categoria)
  return (
    <Tile cor={getTripExpenseCategoryColor(categoria)} tamanho={tamanho}>
      {/* eslint-disable-next-line react-hooks/static-components -- vem de um mapa fixo */}
      <Icone size={Math.round(tamanho * 0.48)} />
    </Tile>
  )
}

function Mexer({ nome, onEditar, onExcluir }) {
  return (
    <span className="mexer">
      <Tooltip content="Editar" bare>
        <IconButton
          variant="ghost"
          size="sm"
          ariaLabel={`Editar ${nome}`}
          icon={<Pencil size={17} />}
          onClick={onEditar}
        />
      </Tooltip>
      <Tooltip content="Excluir" bare>
        <IconButton
          variant="ghost"
          size="sm"
          ariaLabel={`Excluir ${nome}`}
          icon={<Trash2 size={17} />}
          onClick={onExcluir}
        />
      </Tooltip>
    </span>
  )
}

/** Gastos previstos, com a fatia de cada tipo em cima. */
export function TripGastos({ despesas = [], moeda = 'BRL', onNovo, onEditar, onExcluir }) {
  const partes = buildCategoryBreakdown(despesas).filter((p) => p.valor > 0)
  return (
    <Quadro
      titulo="Gastos previstos"
      acao={
        <Button size="sm" leftIcon={<Plus size={18} />} onClick={onNovo}>
          Novo gasto
        </Button>
      }
    >
      {partes.length > 1 ? (
        <>
          <div className="viagem-fatias" aria-hidden="true">
            {partes.map((p) => (
              <i
                key={p.categoria}
                style={{ flexGrow: p.percentual, background: getTripExpenseCategoryColor(p.categoria) }}
              />
            ))}
          </div>
          <ul className="viagem-legenda" aria-label="Quanto vai em cada tipo">
            {partes.map((p) => (
              <li key={p.categoria}>
                <i aria-hidden="true" style={{ background: getTripExpenseCategoryColor(p.categoria) }} />
                {p.label} {Math.round(p.percentual)}%
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {despesas.length ? (
        <ul>
          {despesas.map((d) => {
            const tipo = TRIP_EXPENSE_CATEGORY_MAP[d.categoria]?.label ?? d.categoria
            const nome = d.descricao?.trim() || tipo
            const { principal, secundario } = formatExpenseValues(d, moeda)
            return (
              <Linha
                key={d.id}
                as="li"
                icone={<IconeDoGasto categoria={d.categoria} />}
                nome={nome}
                apoio={nome === tipo ? null : tipo}
                valor={
                  <>
                    {principal}
                    {secundario ? <small className="linha__conversao">{secundario}</small> : null}
                  </>
                }
              >
                <Mexer nome={nome} onEditar={() => onEditar?.(d)} onExcluir={() => onExcluir?.(d)} />
              </Linha>
            )
          })}
        </ul>
      ) : (
        <p className="vazio-curto">Passagem, hospedagem, passeio. Põe o que você imagina gastar que eu somo.</p>
      )}
    </Quadro>
  )
}

export function TripMeta({ meta, onVincular }) {
  if (!meta) {
    return (
      <Quadro titulo="Juntar pra viagem" texto="Liga uma meta e acompanha quanto falta pra ir.">
        <div>
          <Button variant="secondary" onClick={onVincular}>
            Vincular meta
          </Button>
        </div>
      </Quadro>
    )
  }
  const { valorAtual, valorAlvo, valorRestante, percentual } = calcProgressoMeta(meta)
  return (
    <Cartaz
      as="section"
      aria-label="Meta da viagem"
      {...aparenciaDaMeta(meta)}
      cor="azul"
      className="viagem-meta"
      icone={<DesenhoDaMeta nome={meta.nome} size={18} />}
      nome={meta.nome}
      selo={`${Math.round(percentual)}%`}
      rodape={
        <Link className="btn-heroi btn-heroi--claro" to="/goals">
          Ver a meta
        </Link>
      }
    >
      <div>
        Guardado
        <strong className="cartaz__valor">{formatCurrency(valorAtual)}</strong>
        {valorRestante > 0 ? `Faltam ${formatCurrency(valorRestante)} de ${formatCurrency(valorAlvo)}` : 'Juntou tudo'}
      </div>
    </Cartaz>
  )
}

const DE_ONDE_VEM = { duffel: 'Preço de agora', amadeus: 'Preço de agora' }

function temporada(ajuste) {
  const { periodo, fator, tendencia } = ajuste ?? {}
  if (!periodo || fator === 1 || !fator) return null
  return `${periodo}, uns ${Math.round(Math.abs(fator - 1) * 100)}% ${tendencia === 'baixa' ? 'mais barato' : 'mais caro'}`
}

const falar = (t) => [DE_ONDE_VEM[t.fonte] ?? 'Estimativa', temporada(t.ajusteSazonal)].filter(Boolean).join('. ')

/** Preço médio para ir de avião, ônibus e trem saindo da cidade da pessoa. */
export function TripTransporte({ dados, loading, origem, origens = [], onOrigem }) {
  const { onibus, trem } = dados ?? {}
  const opcoes = [
    dados?.disponivel && {
      id: 'aviao',
      nome: 'Avião',
      Icone: Plane,
      cor: 'azul',
      valor: dados.valorMedioBrl,
      apoio: falar(dados),
    },
    onibus?.disponivel && {
      id: 'onibus',
      nome: 'Ônibus',
      Icone: Bus,
      cor: 'verde',
      valor: onibus.valorConvencionalBrl,
      apoio: falar(onibus),
    },
    onibus?.disponivel &&
      onibus.buserDisponivel && {
        id: 'app',
        nome: 'Ônibus por aplicativo',
        Icone: Bus,
        cor: 'rosa',
        valor: onibus.valorBuserBrl,
        apoio: 'Estimativa',
      },
    trem?.disponivel && {
      id: 'trem',
      nome: 'Trem',
      Icone: TrainFront,
      cor: 'laranja',
      valor: trem.valorMedioBrl,
      apoio: falar(trem),
    },
  ].filter(Boolean)
  if (!loading && !opcoes.length && !origens.length) return null
  return (
    <Quadro titulo="Como chegar" texto="Preço aproximado pra data da viagem. Confere no site antes de comprar.">
      {origens.length ? (
        <Select label="Saindo de" value={origem} onChange={onOrigem} options={origens} disabled={loading} />
      ) : null}
      {loading ? (
        <Skeleton variant="card" height={120} />
      ) : opcoes.length ? (
        <ul>
          {opcoes.map(({ id, nome, Icone, cor, valor, apoio }) => (
            <Linha
              key={id}
              as="li"
              icone={
                <Tile cor={cor}>
                  <Icone size={19} />
                </Tile>
              }
              nome={nome}
              apoio={apoio}
              valor={formatCurrency(Number(valor))}
            />
          ))}
        </ul>
      ) : (
        <p className="vazio-curto">Não achei preço pra esse trajeto.</p>
      )}
    </Quadro>
  )
}

export function TripAnotacoes({ observacoes = [], onNova, onEditar, onExcluir }) {
  return (
    <Quadro
      titulo="Não esquecer"
      acao={
        <Button variant="secondary" size="sm" leftIcon={<Plus size={18} />} onClick={onNova}>
          Anotar
        </Button>
      }
    >
      {observacoes.length ? (
        <ul className="anotacoes">
          {observacoes.map((o) => {
            const itens = o.checklist ?? []
            const feitos = itens.filter((i) => i.concluido).length
            // link salvo com outro esquema (javascript:) não vira link (PULSO-TASK-176)
            const link = getSafeHttpUrl(o.linkUrl)
            return (
              <li key={o.id}>
                <button type="button" onClick={() => onEditar?.(o)}>
                  <Tile cor={itens.length ? 'verde' : 'ambar'}>
                    {itens.length ? <ListChecks size={19} /> : <StickyNote size={19} />}
                  </Tile>
                  <span>
                    <b>{o.titulo}</b>
                    {o.conteudo ? <small>{o.conteudo}</small> : null}
                    {itens.length ? (
                      <small>
                        {feitos} de {itens.length} {itens.length === 1 ? 'item feito' : 'itens feitos'}
                      </small>
                    ) : null}
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
                {link ? (
                  <a href={link} target="_blank" rel="noopener noreferrer" className="link-tela">
                    Abrir link<span className="sr-only"> de {o.titulo}</span>{' '}
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                ) : null}
                <Tooltip content="Excluir" bare>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Excluir ${o.titulo}`}
                    icon={<Trash2 size={17} />}
                    onClick={() => onExcluir?.(o)}
                  />
                </Tooltip>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="vazio-curto">Documento, seguro, casaco. Anota aqui e vai marcando.</p>
      )}
    </Quadro>
  )
}
