import { useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { normalize } from '@/utils/transactionValidation.js'
import { formatPercentualCategoria } from '@/utils/budgetUtils.js'

const passou = (c) => c.status === 'estourado' || Number(c.percentualUsado) >= 100

/** Quem passou ou está quase vem primeiro, do pior para o melhor; o resto é tranquilo. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function separarCategorias(categorias = []) {
  const deOlho = categorias.filter((c) => passou(c) || c.status === 'alerta')
  return {
    deOlho: deOlho.sort((a, b) => Number(a.restanteValor) - Number(b.restanteValor)),
    tranquilas: categorias.filter((c) => !deOlho.includes(c)),
  }
}

function Categoria({ categoria: c, grande, onAbrir }) {
  const resto = Number(c.restanteValor)
  const parte = Number(c.percentualUsado ?? 0)
  const estourou = passou(c)
  const icone = (size) => resolveBadgeIcon(c.categoriaIcone ?? 'Tag', { size })
  return (
    <li>
      <button
        type="button"
        className={`orc-cat${grande ? ' orc-cat--grande' : ''}${estourou ? ' orc-cat--passou' : ''}`}
        style={{ '--cor': c.categoriaCor }}
        onClick={() => onAbrir(c.categoriaId)}
      >
        <span className="orc-cat__topo">
          <Tile cor={c.categoriaCor} estilo={grande ? 'claro' : 'suave'}>
            {icone(20)}
          </Tile>
          <b>{c.categoriaNome}</b>
          <small>{formatPercentualCategoria(parte)}</small>
        </span>
        {grande ? (
          <span className="orc-cat__marca" aria-hidden="true">
            {icone(130)}
          </span>
        ) : null}
        <span className="orc-cat__valor">
          {resto < 0 ? 'Passou ' : 'Sobram '}
          <strong>{formatCurrency(Math.abs(resto))}</strong>
        </span>
        <span className="orc-cat__barra" aria-hidden="true">
          <i style={{ width: `${Math.min(100, Math.max(0, parte))}%` }} />
        </span>
        <span className="orc-cat__pe">
          {formatCurrency(c.gastoValor)} de {formatCurrency(c.limiteValor)}
          {Number(c.valorRollover) > 0 ? (
            <span className="orc-cat__sobra">
              <RefreshCw size={14} aria-hidden="true" />
              {formatCurrency(c.valorRollover)} veio do mês passado
            </span>
          ) : null}
        </span>
        <span className="sr-only">, mudar limite</span>
      </button>
    </li>
  )
}

export function BudgetCategorias({ categorias = [], semLimite = [], onAbrir }) {
  const [busca, setBusca] = useState('')
  const termo = normalize(busca)
  const acha = (nome) => !termo || normalize(nome).includes(termo)
  const { deOlho, tranquilas } = separarCategorias(categorias.filter((c) => acha(c.categoriaNome)))
  const soltas = semLimite.filter((c) => acha(c.nome))
  const muitas = categorias.length + semLimite.length > 8

  return (
    <>
      {muitas ? (
        <InputSearch
          className="orc-busca"
          aria-label="Buscar categoria"
          placeholder="Buscar categoria"
          value={busca}
          onChange={setBusca}
        />
      ) : null}
      {termo && !deOlho.length && !tranquilas.length && !soltas.length ? (
        <p className="vazio-curto">Nenhuma categoria com esse nome.</p>
      ) : null}
      {deOlho.length ? (
        <section>
          <h2 className="titulo-parte">Fica de olho</h2>
          <ul className="orc-lista orc-lista--grande">
            {deOlho.map((c) => (
              <Categoria key={c.categoriaId} categoria={c} grande onAbrir={onAbrir} />
            ))}
          </ul>
        </section>
      ) : null}
      {tranquilas.length ? (
        <section>
          <h2 className="titulo-parte">Tranquilas</h2>
          <ul className="orc-lista">
            {tranquilas.map((c) => (
              <Categoria key={c.categoriaId} categoria={c} onAbrir={onAbrir} />
            ))}
          </ul>
        </section>
      ) : null}
      {soltas.length ? (
        <section>
          <h2 className="titulo-parte">Sem limite</h2>
          <ul className="orc-soltas">
            {soltas.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onAbrir(c.id)} aria-label={`Definir limite de ${c.nome}`}>
                  <Tile cor={c.cor} tamanho={36}>
                    {resolveBadgeIcon(c.icone ?? 'Tag', { size: 18 })}
                  </Tile>
                  {c.nome}
                  <Plus size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}
