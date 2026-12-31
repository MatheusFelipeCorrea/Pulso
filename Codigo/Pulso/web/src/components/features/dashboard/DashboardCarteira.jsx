import { useState } from 'react'
import { cn } from '@/design-system/utils/cn.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'

const recado = ({ tipo, saldo, sugestaoDiaria }) => {
  if (tipo === 'POUPANCA') return 'Guardado neste mês'
  if (Number(saldo) < 0) return tipo === 'DINHEIRO' ? 'Saiu mais do que entrou' : 'Passou da recarga'
  if (sugestaoDiaria) return `${formatCurrency(sugestaoDiaria)} por dia até acabar o mês`
  return 'Disponível neste mês'
}

/** Cartões empilhados: tocar em um traz para a frente. */
export function DashboardCarteira({ recursos = [], poupanca, loading }) {
  const [frente, setFrente] = useState('DINHEIRO')
  if (loading) return <Skeleton variant="card" height={360} />

  const todos = [...recursos]
  if (Number(poupanca)) todos.push({ tipo: 'POUPANCA', saldo: poupanca })
  const escolhido = todos.some((r) => r.tipo === frente) ? frente : todos[0]?.tipo
  const pilha = [...todos.filter((r) => r.tipo !== escolhido), ...todos.filter((r) => r.tipo === escolhido)]

  return (
    <section className="carteira" aria-label="Saldos do mês por recurso">
      {pilha.map((recurso) => {
        const { label, icon: Icone, cor } = getResourceConfig(recurso.tipo)
        const naFrente = recurso.tipo === escolhido
        return (
          <button
            key={recurso.tipo}
            type="button"
            className={cn('carteira__cartao', naFrente && 'carteira__cartao--frente')}
            style={{ '--cor-cartao': `var(--ds-mod-${cor}-solid)` }}
            aria-pressed={naFrente}
            onClick={() => setFrente(recurso.tipo)}
          >
            <span className="carteira__topo">
              <Tile estilo="claro" tamanho={36}>
                <Icone size={18} />
              </Tile>
              <span>{label}</span>
              <strong>{formatCurrency(Number(recurso.saldo))}</strong>
            </span>
            {naFrente ? (
              <span className="carteira__dentro">
                <Icone className="carteira__marca" size={120} strokeWidth={1.4} aria-hidden="true" />
                <b>{formatCurrency(Number(recurso.saldo))}</b>
                <span>{recado(recurso)}</span>
              </span>
            ) : null}
          </button>
        )
      })}
    </section>
  )
}
