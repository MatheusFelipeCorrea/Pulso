import { useState } from 'react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { cn } from '@/design-system/utils/cn.js'

const diaPorExtenso = (dia) =>
  new Date(`${dia}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })

/** Completa os dias sem movimento, para o mês inteiro caber no desenho. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function completarMes(serie = [], periodo) {
  if (!/^\d{4}-\d{2}$/.test(periodo ?? '')) return serie
  const [ano, mes] = periodo.split('-').map(Number)
  const porDia = Object.fromEntries(serie.map((item) => [item.dia, item]))
  return Array.from({ length: new Date(ano, mes, 0).getDate() }, (_, i) => {
    const dia = `${periodo}-${String(i + 1).padStart(2, '0')}`
    return {
      dia,
      receitas: Number(porDia[dia]?.receitas ?? 0),
      despesas: Number(porDia[dia]?.despesas ?? 0),
    }
  })
}

/**
 * O que entrou (para cima) e saiu (para baixo) em cada dia. Passar o mouse, tocar ou usar as setas
 * mostra o dia escrito; sem escolher nada, `resumo` fica no lugar.
 */
export function BarrasDoMes({ serie, periodo, resumo, hoje, onDia, diaEscolhido, className }) {
  const dias = completarMes(serie, periodo)
  const [visto, setVisto] = useState(null)
  const teto = Math.max(1, ...dias.flatMap((d) => [d.receitas, d.despesas]))
  // raiz quadrada: o salário não achata os gastos pequenos
  const altura = (v) => (v > 0 ? Math.max(5, Math.sqrt(v / teto) * 100) : 0)
  const indice = dias.findIndex((d) => d.dia === (visto ?? diaEscolhido))
  const dia = dias[indice]

  const aoTeclar = (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (passo) {
      e.preventDefault()
      const base = indice < 0 ? (passo > 0 ? -1 : dias.length) : indice
      setVisto(dias[Math.min(dias.length - 1, Math.max(0, base + passo))].dia)
    } else if (e.key === 'Escape') setVisto(null)
    else if ((e.key === 'Enter' || e.key === ' ') && dia && onDia) {
      e.preventDefault()
      onDia(dia.dia)
    }
  }

  return (
    <div className={cn('barras-mes', className)}>
      <p className="barras-mes__dia" aria-live="polite">
        {dia ? (
          <>
            <b>{diaPorExtenso(dia.dia)}</b>
            {dia.receitas ? ` entrou ${formatCurrency(dia.receitas)}` : ''}
            {dia.despesas ? `${dia.receitas ? ',' : ''} saiu ${formatCurrency(dia.despesas)}` : ''}
            {dia.receitas || dia.despesas ? '' : ' sem movimento'}
          </>
        ) : (
          resumo
        )}
      </p>
      <div
        className="barras-mes__grafico"
        role="group"
        tabIndex={0}
        aria-label="Entradas e saídas por dia. Use as setas para ver cada dia."
        onKeyDown={aoTeclar}
        onMouseLeave={() => setVisto(null)}
        onBlur={() => setVisto(null)}
      >
        {dias.map((d, i) => (
          <span
            key={d.dia}
            className={cn(
              'barras-mes__coluna',
              i === indice && 'barras-mes__coluna--vista',
              d.dia === hoje && 'barras-mes__coluna--hoje'
            )}
            onMouseEnter={() => setVisto(d.dia)}
            onClick={() => (onDia ? onDia(d.dia) : setVisto(d.dia))}
          >
            <i className="barras-mes__cima">
              <i style={{ height: `${altura(d.receitas)}%` }} />
            </i>
            <i className="barras-mes__baixo">
              <i style={{ height: `${altura(d.despesas)}%` }} />
            </i>
            <small>{i + 1}</small>
          </span>
        ))}
      </div>
    </div>
  )
}
