import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { periodoAtual } from '@/utils/transactionRecurrence.js'
import { REPORT_PERIODOS, MESES_LONGOS, anoAtual, rotuloFiltro, somarMeses } from '@/utils/reportUtils.js'

/** Popover com a grade de meses (ou de anos) para pular direto para um período. */
function PeriodPopover({ filtro, onChange, onClose }) {
  const ref = useRef(null)
  const isAno = filtro.periodo === 'ano'
  const atual = periodoAtual()
  const [anoVisivel, setAnoVisivel] = useState(Number(isAno ? filtro.ano : filtro.mes.slice(0, 4)))

  useEffect(() => {
    const fecharFora = (e) => {
      if (ref.current && !ref.current.parentElement.contains(e.target)) onClose()
    }
    const fecharEsc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', fecharFora)
    document.addEventListener('keydown', fecharEsc)
    return () => {
      document.removeEventListener('mousedown', fecharFora)
      document.removeEventListener('keydown', fecharEsc)
    }
  }, [onClose])

  if (isAno) {
    const limite = Number(anoAtual())
    const anos = Array.from({ length: 6 }, (_, i) => limite - 5 + i)
    return (
      <div ref={ref} className="reports-popover" role="dialog" aria-label="Escolher ano">
        <div className="reports-popover__grid reports-popover__grid--anos">
          {anos.map((a) => (
            <button
              key={a}
              type="button"
              className="reports-popover__cell"
              aria-pressed={String(a) === filtro.ano}
              onClick={() => {
                onChange({ ano: String(a) })
                onClose()
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={ref} className="reports-popover" role="dialog" aria-label="Escolher mês">
      <div className="reports-popover__header">
        <button
          type="button"
          className="reports-popover__nav"
          onClick={() => setAnoVisivel((a) => a - 1)}
          aria-label="Ano anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <strong>{anoVisivel}</strong>
        <button
          type="button"
          className="reports-popover__nav"
          onClick={() => setAnoVisivel((a) => a + 1)}
          disabled={anoVisivel >= Number(anoAtual())}
          aria-label="Próximo ano"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="reports-popover__grid">
        {MESES_LONGOS.map((nome, i) => {
          const valor = `${anoVisivel}-${String(i + 1).padStart(2, '0')}`
          return (
            <button
              key={valor}
              type="button"
              className="reports-popover__cell"
              aria-pressed={valor === filtro.mes}
              aria-label={`${nome} de ${anoVisivel}`}
              data-current={valor === atual || undefined}
              disabled={valor > atual}
              onClick={() => {
                onChange({ mes: valor })
                onClose()
              }}
            >
              {nome.slice(0, 3)}
            </button>
          )
        })}
      </div>
      {filtro.periodo !== 'mes' ? (
        <p className="reports-popover__hint">Escolha o último mês da janela</p>
      ) : null}
    </div>
  )
}

/**
 * Barra de período: abas (Mês, 3M, 6M, 12M, Ano) + navegador com setas e o rótulo do período,
 * que abre a grade de meses/anos. Nos intervalos, o mês escolhido é o último da janela.
 */
export function ReportPeriodFilter({ filtro, onChange, loading = false }) {
  const [aberto, setAberto] = useState(false)
  const fecharPopover = useCallback(() => setAberto(false), [])
  const isAno = filtro.periodo === 'ano'
  const noLimite = isAno ? filtro.ano >= anoAtual() : filtro.mes >= periodoAtual()

  const navegar = (passo) => {
    if (isAno) onChange({ ano: String(Number(filtro.ano) + passo) })
    else onChange({ mes: somarMeses(filtro.mes, passo) })
  }

  return (
    <div className="reports-filter" aria-busy={loading}>
      <div className="reports-filter__tabs" role="radiogroup" aria-label="Tipo de período">
        {REPORT_PERIODOS.map((p) => (
          <button
            key={p.value}
            type="button"
            role="radio"
            aria-checked={filtro.periodo === p.value}
            aria-label={p.descricao}
            title={p.descricao}
            className="reports-filter__tab"
            onClick={() => onChange({ periodo: p.value })}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="reports-filter__nav">
        <button
          type="button"
          className="reports-filter__arrow"
          onClick={() => navegar(-1)}
          aria-label={isAno ? 'Ano anterior' : 'Mês anterior'}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="reports-filter__current">
          <button
            type="button"
            className="reports-filter__label"
            aria-haspopup="dialog"
            aria-expanded={aberto}
            onClick={() => setAberto((v) => !v)}
          >
            <CalendarDays size={16} aria-hidden />
            <span aria-live="polite">{rotuloFiltro(filtro)}</span>
            <ChevronDown size={14} aria-hidden className="reports-filter__chevron" />
          </button>
          {aberto ? <PeriodPopover filtro={filtro} onChange={onChange} onClose={fecharPopover} /> : null}
        </div>

        <button
          type="button"
          className="reports-filter__arrow"
          onClick={() => navegar(1)}
          disabled={noLimite}
          aria-label={isAno ? 'Próximo ano' : 'Próximo mês'}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
