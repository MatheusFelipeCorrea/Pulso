import { useRef } from 'react'
import { addDays, format, isSameDay, isSameMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowDownLeft, ArrowUpRight, Banknote, Bell } from 'lucide-react'
import { getCalendarDays } from '@/design-system/components/pickers/shared/calendarUtils.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { valoresOcultos } from '@/design-system/utils/valoresOcultos.js'
import { cn } from '@/design-system/utils/cn.js'

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const MARCAS = [
  { campo: 'temReceita', nome: 'Entrou', cor: 'verde', Icone: ArrowDownLeft },
  { campo: 'temDespesa', nome: 'Saiu', cor: 'laranja', Icone: ArrowUpRight },
  { campo: 'temLembrete', nome: 'Lembrete', cor: 'roxo', Icone: Bell },
  { campo: 'temRecebimentoFixo', nome: 'Vai entrar', cor: 'azul', Icone: Banknote },
]

const curto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const falar = (d) =>
  [
    d.receitas ? `entrou ${formatCurrency(d.receitas)}` : '',
    d.despesas ? `saiu ${formatCurrency(d.despesas)}` : '',
    d.lembretes ? `${d.lembretes} ${d.lembretes === 1 ? 'lembrete' : 'lembretes'}` : '',
    d.temRecebimentoFixo ? 'recebimento previsto' : '',
  ]
    .filter(Boolean)
    .join(', ')

export function CalendarMonthGrid({ monthDate, selectedDate, dias = {}, onSelectDay }) {
  const gradeRef = useRef(null)
  const hoje = new Date()

  const aoTeclar = (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]
    if (!passo || !selectedDate) return
    const alvo = addDays(selectedDate, passo)
    if (!isSameMonth(alvo, monthDate)) return
    e.preventDefault()
    onSelectDay?.(alvo)
    gradeRef.current?.querySelector(`[data-dia="${format(alvo, 'yyyy-MM-dd')}"]`)?.focus()
  }

  return (
    <div className="cal-grade">
      <div className="cal-grade__semana" aria-hidden="true">
        {SEMANA.map((nome) => (
          <span key={nome}>{nome}</span>
        ))}
      </div>
      <div
        ref={gradeRef}
        className="cal-grade__dias"
        role="group"
        aria-label={format(monthDate, "MMMM 'de' yyyy", { locale: ptBR })}
        onKeyDown={aoTeclar}
      >
        {getCalendarDays(monthDate).map((dia) => {
          const chave = format(dia, 'yyyy-MM-dd')
          const marca = dias[chave] ?? {}
          const escolhido = Boolean(selectedDate && isSameDay(dia, selectedDate))
          const eHoje = isSameDay(dia, hoje)
          const resultado = Number(marca.receitas ?? 0) - Number(marca.despesas ?? 0)
          if (!isSameMonth(dia, monthDate))
            return <span key={chave} className="cal-dia cal-dia--fora" aria-hidden="true" />
          return (
            <button
              key={chave}
              type="button"
              data-dia={chave}
              tabIndex={escolhido || !selectedDate ? 0 : -1}
              aria-pressed={escolhido}
              aria-current={eHoje ? 'date' : undefined}
              className={cn('cal-dia', escolhido && 'cal-dia--escolhido', eHoje && 'cal-dia--hoje')}
              onClick={() => onSelectDay?.(dia)}
            >
              <span className="sr-only">
                {[`${eHoje ? 'Hoje, ' : ''}${format(dia, "d 'de' MMMM", { locale: ptBR })}`, falar(marca)]
                  .filter(Boolean)
                  .join(': ')}
              </span>
              <span className="cal-dia__topo" aria-hidden="true">
                <b>{format(dia, 'd')}</b>
                {resultado && !valoresOcultos() ? (
                  <small className={resultado > 0 ? 'cal-dia__entrou' : undefined}>
                    {resultado > 0 ? '+' : '−'}
                    {curto.format(Math.abs(resultado))}
                  </small>
                ) : null}
              </span>
              <span className="cal-dia__marcas" aria-hidden="true">
                {MARCAS.filter((m) => marca[m.campo]).map(({ campo, cor, Icone }) => (
                  <Tile key={campo} cor={cor} tamanho={24}>
                    <Icone size={14} />
                  </Tile>
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <ul className="cal-legenda">
        {MARCAS.map(({ nome, cor, Icone }) => (
          <li key={nome}>
            <Tile cor={cor} tamanho={22}>
              <Icone size={13} />
            </Tile>
            {nome}
          </li>
        ))}
      </ul>
    </div>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- exporta utilitário junto do componente; afeta só o fast refresh em dev
export const dateToApiKey = (date) => format(date, 'yyyy-MM-dd')
