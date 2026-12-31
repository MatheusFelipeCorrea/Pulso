import { useMemo } from 'react'
import { endOfWeek, format, isSameDay, isSameWeek, parseISO, startOfWeek, subWeeks } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeftRight, RefreshCw } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { cn } from '@/design-system/utils/cn.js'
import { isAjusteSaldoImportacao } from '@/utils/importBeneficioUtils.js'
import { getResourceConfig } from '@/components/tela/recursos.js'

const SEGUNDA = { weekStartsOn: 1 }
const gastos = (lista) => lista.reduce((s, t) => s + (t.tipo === 'DESPESA' ? Number(t.valor) : 0), 0)

function nomeDaSemana(data, hoje) {
  if (isSameWeek(data, hoje, SEGUNDA)) return 'Esta semana'
  if (isSameWeek(data, subWeeks(hoje, 1), SEGUNDA)) return 'Semana passada'
  const inicio = startOfWeek(data, SEGUNDA)
  const fim = endOfWeek(data, SEGUNDA)
  const mesmoMes = inicio.getMonth() === fim.getMonth()
  return `${format(inicio, mesmoMes ? 'd' : "d 'de' MMMM", { locale: ptBR })} a ${format(fim, "d 'de' MMMM", { locale: ptBR })}`
}

/** Junta em semanas (de segunda a domingo) e, dentro delas, em dias. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function agruparPorSemana(transacoes, hoje = new Date()) {
  const semanas = new Map()
  for (const tx of transacoes) {
    const data = parseISO(tx.data)
    const chave = format(startOfWeek(data, SEGUNDA), 'yyyy-MM-dd')
    if (!semanas.has(chave)) semanas.set(chave, { chave, nome: nomeDaSemana(data, hoje), dias: new Map() })
    const { dias } = semanas.get(chave)
    const dia = format(data, 'yyyy-MM-dd')
    if (!dias.has(dia)) dias.set(dia, { chave: dia, data, itens: [] })
    dias.get(dia).itens.push(tx)
  }
  return [...semanas.values()].map((s) => {
    const dias = [...s.dias.values()].map((d) => ({ ...d, saiu: gastos(d.itens) }))
    return { ...s, dias, saiu: dias.reduce((t, d) => t + d.saiu, 0) }
  })
}

function Item({ transacao: tx, onEdit }) {
  const receita = tx.tipo === 'RECEITA'
  const transferencia = tx.tipo === 'TRANSFERENCIA'
  const { label, icon: Icone, cor } = getResourceConfig(tx.recurso)
  const destino = tx.recursoDestino ? getResourceConfig(tx.recursoDestino).label : null
  const valor = formatCurrency(Number(tx.valor))
  const nome = tx.descricao || (transferencia ? `${label} para ${destino}` : tx.categoria?.nome)
  return (
    <li>
      <button type="button" className="linha" onClick={() => onEdit?.(tx)}>
        <Tile cor={transferencia ? 'azul' : (tx.categoria?.cor ?? 'roxo')}>
          {transferencia ? <ArrowLeftRight size={18} /> : resolveBadgeIcon(tx.categoria?.icone ?? 'Tag', { size: 18 })}
        </Tile>
        <span className="linha__texto">
          <span className="linha__nome">
            {nome}
            {tx.recorrente || tx.paiId ? (
              <RefreshCw className="tx-repete" size={14} aria-label="Se repete" role="img" />
            ) : null}
          </span>
          <span className="linha__apoio tx-recurso" style={{ color: `var(--ds-mod-${cor})` }}>
            <Icone size={14} aria-hidden="true" />
            {transferencia ? `${label} para ${destino}` : label}
          </span>
          {isAjusteSaldoImportacao(tx.descricao) ? (
            <span className="linha__apoio">Só acerta o saldo, não entra no resumo</span>
          ) : null}
        </span>
        <span className={cn('linha__valor', receita && 'linha__valor--entrou')}>
          {transferencia ? valor : `${receita ? '+' : '−'} ${valor}`}
        </span>
        <span className="sr-only">, abrir pra editar ou excluir</span>
      </button>
    </li>
  )
}

function Dia({ dia, hoje, ...acoes }) {
  const eHoje = isSameDay(dia.data, hoje)
  return (
    <article className={cn('ds-card tx-dia', eHoje && 'tx-dia--hoje')}>
      <header>
        <b aria-hidden="true">{format(dia.data, 'd')}</b>
        <h3>
          <span className="sr-only">{format(dia.data, "d 'de' MMMM, ", { locale: ptBR })}</span>
          {eHoje ? 'hoje' : format(dia.data, 'EEEE', { locale: ptBR })}
        </h3>
        {dia.itens.length > 1 && dia.saiu ? <span>− {formatCurrency(dia.saiu)}</span> : null}
      </header>
      <ul>
        {dia.itens.map((tx) => (
          <Item key={tx.id} transacao={tx} {...acoes} />
        ))}
      </ul>
    </article>
  )
}

export function TransactionList({
  transacoes = [],
  loading,
  filtrada,
  onEdit,
  onNova,
  onLimpar,
  temMais,
  onMais,
  buscandoMais,
}) {
  const hoje = useMemo(() => new Date(), [])
  const semanas = useMemo(() => agruparPorSemana(transacoes, hoje), [transacoes, hoje])

  if (loading && !transacoes.length) {
    return (
      <div className="tx-dias" aria-busy="true" aria-label="Carregando transações">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} variant="card" height={170} />
        ))}
      </div>
    )
  }

  if (!transacoes.length) {
    return filtrada ? (
      <EmptyState
        title="Nada com esses filtros"
        description="Tenta outro período ou tira um filtro."
        action={{ label: 'Limpar filtros', onClick: onLimpar }}
      />
    ) : (
      <EmptyState
        title="Nada anotado neste mês"
        description="Lança a primeira, leva uns segundos."
        action={{ label: 'Nova transação', onClick: onNova }}
      />
    )
  }

  return (
    <div className={cn('tx-semanas', loading && 'tx-semanas--trocando')} aria-busy={loading || undefined}>
      {semanas.map((semana, i) => (
        <section key={semana.chave} className="tx-semana">
          <header>
            <h2 className="titulo-parte">{semana.nome}</h2>
            {/* a última semana pode estar pela metade enquanto há mais para buscar */}
            {semana.saiu && !(temMais && i === semanas.length - 1) ? (
              <span>Saiu {formatCurrency(semana.saiu)}</span>
            ) : null}
          </header>
          <div className="tx-dias">
            {semana.dias.map((dia) => (
              <Dia key={dia.chave} dia={dia} hoje={hoje} onEdit={onEdit} />
            ))}
          </div>
        </section>
      ))}
      {temMais ? (
        <Button variant="secondary" fullWidth loading={buscandoMais} onClick={onMais}>
          Ver mais
        </Button>
      ) : null}
    </div>
  )
}
