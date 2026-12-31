import { useMemo } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, RotateCcw } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { categoriaFilterOptions } from '@/utils/filterOptions.js'
import { filtrosTransacaoSaoPadrao } from '@/utils/transactionFilters.js'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { DateRangePicker } from '@/design-system/components/pickers/DateRangePicker/DateRangePicker.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { EscolherRecurso } from '@/components/tela/Escolhas.jsx'

const TIPOS = [
  { value: 'TODOS', label: 'Tudo' },
  { value: 'RECEITA', label: 'Entrou', icon: <ArrowDownLeft size={17} /> },
  { value: 'DESPESA', label: 'Saiu', icon: <ArrowUpRight size={17} /> },
  { value: 'TRANSFERENCIA', label: 'Movi', icon: <ArrowLeftRight size={17} /> },
]

/** Cada escolha já filtra. Tocar de novo na mesma tira o filtro. */
export function TransactionFilters({ filtros, opcoes, saldos, onChange, onLimpar }) {
  const categorias = useMemo(
    () => categoriaFilterOptions(opcoes?.categorias ?? []).filter((c) => c.value),
    [opcoes?.categorias]
  )
  const recursos = (opcoes?.recursos ?? []).filter((r) => r.value !== 'TODOS')
  const mudar = (parte) => onChange?.({ ...filtros, ...parte })

  return (
    <section className="tx-filtros" aria-label="Filtros">
      {recursos.length ? (
        <EscolherRecurso
          rotulo="Filtrar por recurso"
          opcoes={recursos}
          saldos={saldos}
          valor={filtros.recurso}
          onChange={(recurso) => mudar({ recurso: recurso === filtros.recurso ? 'TODOS' : recurso })}
        />
      ) : null}

      <div className="tx-filtros__linha">
        <DateRangePicker
          startDate={filtros.dataInicio}
          endDate={filtros.dataFim}
          onChange={({ start, end }) => mudar({ dataInicio: start, dataFim: end })}
          maxDate={new Date()}
        />
        <InputSearch
          aria-label="Buscar por descrição ou tag"
          value={filtros.busca}
          onChange={(busca) => mudar({ busca })}
          placeholder="Buscar por descrição ou tag"
        />
        <SegmentedControl aria-label="Tipo" options={TIPOS} value={filtros.tipo} onChange={(tipo) => mudar({ tipo })} />
      </div>

      <div className="tx-filtros__linha">
        <div className="tx-filtros__categorias" role="group" aria-label="Filtrar por categoria">
          {categorias.map((c) => {
            const ativa = filtros.categoria === c.value
            return (
              <Tooltip key={c.value} content={c.label} bare>
                <button
                  type="button"
                  aria-label={c.label}
                  aria-pressed={ativa}
                  className={cn('tx-filtros__categoria', ativa && 'tx-filtros__categoria--ativa')}
                  onClick={() => mudar({ categoria: ativa ? null : c.value })}
                >
                  <Tile cor={c.iconColor} estilo={ativa ? 'cheio' : 'suave'} tamanho={44}>
                    {c.icon}
                  </Tile>
                  {ativa ? <span>{c.label}</span> : null}
                </button>
              </Tooltip>
            )
          })}
        </div>
        {filtrosTransacaoSaoPadrao(filtros) ? null : (
          <Button variant="outline" leftIcon={<RotateCcw size={16} />} onClick={onLimpar}>
            Limpar filtros
          </Button>
        )}
      </div>
    </section>
  )
}
