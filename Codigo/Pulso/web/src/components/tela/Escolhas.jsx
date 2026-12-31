import { cn } from '@/design-system/utils/cn.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { getResourceConfig } from './recursos.js'

/** Escolhas com ícone colorido e nome embaixo, como as categorias. */
export function EscolherIcone({ opcoes = [], valor, onChange, rotulo }) {
  return (
    <div className="escolher-icone" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={valor === o.value}
          disabled={o.disabled}
          className={cn('escolher-icone__opcao', valor === o.value && 'escolher-icone__opcao--ativa')}
          onClick={() => onChange?.(o.value)}
        >
          <Tile cor={o.iconColor ?? o.cor} estilo={valor === o.value ? 'cheio' : 'suave'} tamanho={42}>
            {o.icon}
          </Tile>
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}

/** De onde sai o dinheiro, em cartões coloridos. `aviso` explica por que um não serve. */
export function EscolherRecurso({ opcoes = [], valor, onChange, rotulo, saldos = {}, nomes = {}, aviso }) {
  return (
    <div className="escolher-recurso" role="group" aria-label={rotulo}>
      {opcoes.map(({ value }) => {
        const { label, icon: Icone, cor } = getResourceConfig(value)
        const motivo = aviso?.(value)
        const apoio = motivo ? 'Não serve pra essa' : saldos[value]
        return (
          <button
            key={value}
            type="button"
            aria-pressed={valor === value}
            disabled={Boolean(motivo) && valor !== value}
            className={cn('escolher-recurso__opcao', valor === value && 'escolher-recurso__opcao--ativa')}
            style={{ '--cor-recurso': `var(--ds-mod-${cor}-solid)` }}
            onClick={() => onChange?.(value)}
          >
            <Tile cor={cor} estilo={valor === value ? 'claro' : 'cheio'} tamanho={36}>
              <Icone size={18} />
            </Tile>
            <span>
              {nomes[value] ?? label}
              {apoio ? <small>{apoio}</small> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
