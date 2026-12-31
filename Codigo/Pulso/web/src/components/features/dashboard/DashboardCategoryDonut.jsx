import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

const NA_LISTA = 6
const RAIO = 80
const VOLTA = 2 * Math.PI * RAIO
const FOLGA = 20

/** As maiores fatias e, no fim, a soma do resto. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function montarFatias(categorias) {
  const itens = categorias
    .map((c) => ({ id: c.categoriaId, nome: c.nome, icone: c.icone, cor: c.cor, total: Number(c.total) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)
  const total = itens.reduce((soma, c) => soma + c.total, 0)
  const resto = itens.slice(NA_LISTA)
  const fatias = itens.slice(0, NA_LISTA)
  if (resto.length) {
    fatias.push({
      id: 'resto',
      nome: `Mais ${resto.length} ${resto.length === 1 ? 'categoria' : 'categorias'}`,
      icone: 'Tag',
      cor: 'var(--ds-mod-cinza)',
      total: resto.reduce((soma, c) => soma + c.total, 0),
    })
  }
  return { total, fatias: fatias.map((f) => ({ ...f, percentual: (f.total / total) * 100 })) }
}

function Rosca({ fatias, total, ativa, onVer }) {
  // fatia pequena vira bolinha; o que ela ganha sai das grandes, para o anel fechar
  const minimo = fatias.length > 1 ? FOLGA + 4 : 0
  const pequenas = fatias.filter((f) => (f.total / total) * VOLTA < minimo)
  const grandes = fatias.filter((f) => !pequenas.includes(f)).reduce((s, f) => s + f.total, 0)
  const livre = VOLTA - pequenas.length * minimo
  const tamanhos = fatias.map((f) => (pequenas.includes(f) ? minimo : (f.total / grandes) * livre))
  const inicios = tamanhos.map((_, i) => tamanhos.slice(0, i).reduce((s, t) => s + t, 0))
  const folga = fatias.length > 1 ? FOLGA : 0
  return (
    <div className="rosca">
      <svg viewBox="0 0 200 200" aria-hidden="true" onMouseLeave={() => onVer(null)}>
        {fatias.map((f, i) => (
          <circle
            key={f.id}
            cx="100"
            cy="100"
            r={RAIO}
            fill="none"
            stroke={f.cor}
            strokeWidth="17"
            strokeLinecap="round"
            strokeDasharray={`${Math.max(0.1, tamanhos[i] - folga)} ${VOLTA}`}
            strokeDashoffset={-(inicios[i] + folga / 2)}
            transform="rotate(-90 100 100)"
            opacity={!ativa || ativa === f.id ? 1 : 0.25}
            onMouseEnter={() => onVer(f.id)}
          />
        ))}
      </svg>
      <div className="rosca__meio">
        <Wallet size={20} aria-hidden="true" />
        <span>Total de gastos</span>
        <strong>{formatCurrency(total)}</strong>
      </div>
    </div>
  )
}

export function DashboardCategoryDonut({ categorias = [], loading }) {
  const [ativa, setAtiva] = useState(null)
  const { fatias, total } = useMemo(() => montarFatias(categorias), [categorias])
  const maior = Math.max(1, ...fatias.map((f) => f.total))

  return (
    <Quadro
      titulo="Para onde foi"
      acao={
        <Link to="/budget" className="link-tela">
          Ver orçamento
        </Link>
      }
    >
      {loading ? (
        <Skeleton variant="card" height={300} />
      ) : total === 0 ? (
        <p className="vazio-curto">Nenhum gasto neste mês ainda.</p>
      ) : (
        <div className="para-onde">
          <Rosca fatias={fatias} total={total} ativa={ativa} onVer={setAtiva} />
          <ul className="para-onde__lista">
            {fatias.map((f) => (
              <li
                key={f.id}
                className={cn(ativa && ativa !== f.id && 'para-onde__apagada')}
                onMouseEnter={() => setAtiva(f.id)}
                onMouseLeave={() => setAtiva(null)}
              >
                <Tile cor={f.cor} tamanho={36}>
                  {resolveBadgeIcon(f.icone ?? 'Tag', { size: 17 })}
                </Tile>
                <div>
                  <p>
                    <span>{f.nome}</span>
                    <strong>{formatCurrency(f.total)}</strong>
                  </p>
                  <span className="para-onde__barra" aria-hidden="true">
                    <i style={{ width: `${(f.total / maior) * 100}%`, background: f.cor }} />
                  </span>
                  <small>{formatPercent(f.percentual)} dos gastos</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Quadro>
  )
}
