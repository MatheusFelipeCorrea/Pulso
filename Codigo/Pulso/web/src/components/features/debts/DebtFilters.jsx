import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { DateRangePicker } from '@/design-system/components/pickers/DateRangePicker/DateRangePicker.jsx'
import { Pergunta } from '@/components/tela/Janela.jsx'
import { DEBT_STATUS_FILTERS, DEBT_TABS, DEFAULT_DEBT_FILTROS, filtrosDividaSaoPadrao } from '@/utils/debtFilters.js'

/** Busca sempre à vista; o resto abre quando a pessoa quer. Tudo vale na hora. */
export function DebtFilters({ filtros, tabAtiva, onChange }) {
  const [aberto, setAberto] = useState(false)
  const limpo = filtrosDividaSaoPadrao(filtros)
  const mudar = (campos) => onChange({ ...filtros, ...campos, pagina: 1 })

  return (
    <>
      <InputSearch
        aria-label="Buscar pessoa"
        placeholder="Buscar pessoa"
        value={filtros.busca}
        onChange={(busca) => mudar({ busca })}
      />
      <Button
        variant="outline"
        aria-expanded={aberto}
        leftIcon={<SlidersHorizontal size={18} />}
        onClick={() => setAberto((a) => !a)}
      >
        Filtros
      </Button>
      {limpo ? null : (
        <Button variant="ghost" onClick={() => onChange(DEFAULT_DEBT_FILTROS())}>
          Limpar filtros
        </Button>
      )}
      {aberto ? (
        <div className="ds-card dividas-filtros__mais">
          {tabAtiva === DEBT_TABS.QUITADAS ? null : (
            <Pergunta titulo="Prazo">
              <Chips
                aria-label="Prazo"
                value={filtros.status}
                onChange={(status) => mudar({ status })}
                options={[
                  { value: DEBT_STATUS_FILTERS.TODAS, label: 'Qualquer' },
                  { value: DEBT_STATUS_FILTERS.VENCIDA, label: 'Atrasadas' },
                  { value: DEBT_STATUS_FILTERS.VENCE_BREVE, label: 'Vencendo' },
                ]}
              />
            </Pergunta>
          )}
          <Pergunta titulo="Ordem">
            <Chips
              aria-label="Ordem"
              value={filtros.ordenarValor}
              onChange={(ordenarValor) => mudar({ ordenarValor })}
              options={[
                { value: '', label: 'Mais recentes' },
                { value: 'desc', label: 'Maior valor' },
                { value: 'asc', label: 'Menor valor' },
              ]}
            />
          </Pergunta>
          <DateRangePicker
            label="Emprestado entre"
            startDate={filtros.dataInicio}
            endDate={filtros.dataFim}
            onChange={({ start, end }) => mudar({ dataInicio: start, dataFim: end })}
            maxDate={new Date()}
            fullWidth
          />
          <DateRangePicker
            label="Pra devolver entre"
            startDate={filtros.prazoInicio}
            endDate={filtros.prazoFim}
            onChange={({ start, end }) => mudar({ prazoInicio: start, prazoFim: end })}
            fullWidth
          />
        </div>
      ) : null}
    </>
  )
}
