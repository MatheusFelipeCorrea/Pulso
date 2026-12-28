import { useMemo, useState } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { filtrosTransacaoSaoPadrao } from '@/utils/transactionFilters.js'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { DateRangePicker } from '@/design-system/components/pickers/DateRangePicker/DateRangePicker.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { categoriaFilterOptions, recursoFilterOptions, toSelectOptions } from '@/utils/filterOptions.js'

export function TransactionFilters({
  filtros,
  filtrosAtivos,
  opcoes,
  opcoesLoading,
  onChange,
  onFiltrar,
  onLimpar,
  filtrosPendentes,
  loading,
  somentePeriodoCategoria = false,
}) {
  const [aberto, setAberto] = useState(() => !filtrosTransacaoSaoPadrao(filtrosAtivos))
  const mostrarCampos = somentePeriodoCategoria || aberto
  const categoriaOptions = useMemo(
    () => categoriaFilterOptions(opcoes?.categorias ?? []),
    [opcoes?.categorias]
  )
  const tipoOptions = toSelectOptions(opcoes?.tipos)
  const recursoOptions = recursoFilterOptions(opcoes?.recursos)

  const podeLimpar = !filtrosPendentes && !filtrosTransacaoSaoPadrao(filtrosAtivos)

  const handleFilterChange = (patch) => {
    onChange?.({ ...filtros, ...patch })
  }

  const handleBotao = () => {
    if (filtrosPendentes) {
      onFiltrar?.()
    } else if (podeLimpar) {
      onLimpar?.()
    }
  }

  const botaoIcon = loading ? (
    <SpinnerDots label={podeLimpar && !filtrosPendentes ? 'Limpando filtros...' : 'Aplicando filtros...'} />
  ) : podeLimpar && !filtrosPendentes ? (
    <RotateCcw size={16} />
  ) : undefined

  const botaoAplicar = (
    <div className="tx-filters__action-wrap">
      <Button
        variant={podeLimpar && !filtrosPendentes ? 'secondary' : 'primary'}
        size="md"
        disabled={loading || (!filtrosPendentes && !podeLimpar)}
        onClick={handleBotao}
        leftIcon={botaoIcon}
        className="tx-filters__action"
      >
        {filtrosPendentes ? 'Filtrar' : podeLimpar ? 'Limpar filtros' : 'Filtrar'}
      </Button>
    </div>
  )

  if (opcoesLoading) {
    return (
      <section className="tx-filters-card">
        <Skeleton className="h-[4.5rem] w-full rounded-lg" />
      </section>
    )
  }

  return (
    <section className="tx-filters-card">
      {somentePeriodoCategoria ? null : (
        <div className="filters-bar">
          <div className="filters-bar__search">
            <InputSearch
              label="Buscar"
              value={filtros.busca}
              onChange={(v) => handleFilterChange({ busca: v })}
              placeholder="Buscar por descrição ou tag..."
            />
          </div>
          <Button
            variant="secondary"
            size="md"
            aria-expanded={aberto}
            leftIcon={<SlidersHorizontal size={16} />}
            onClick={() => setAberto((atual) => !atual)}
          >
            Filtros
          </Button>
          {botaoAplicar}
        </div>
      )}

      {mostrarCampos ? (
        <div className={somentePeriodoCategoria ? 'filters-bar' : 'tx-filters__row tx-filters__row--collapsible'}>
          <DateRangePicker
            label="Período"
            startDate={filtros.dataInicio}
            endDate={filtros.dataFim}
            onChange={({ start, end }) => handleFilterChange({ dataInicio: start, dataFim: end })}
            maxDate={new Date()}
            fullWidth
          />

          <Select
            label="Categoria"
            value={filtros.categoria || ''}
            onChange={(v) => handleFilterChange({ categoria: v || null })}
            options={categoriaOptions}
          />

          {somentePeriodoCategoria ? (
            botaoAplicar
          ) : (
            <>
              <Select
                label="Tipo"
                value={filtros.tipo}
                onChange={(v) => handleFilterChange({ tipo: v })}
                options={tipoOptions}
              />

              <Select
                label="Recurso"
                value={filtros.recurso}
                onChange={(v) => handleFilterChange({ recurso: v })}
                options={recursoOptions}
              />
            </>
          )}
        </div>
      ) : null}
    </section>
  )
}
