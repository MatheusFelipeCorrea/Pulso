import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLocalStorage } from '@/design-system/hooks/useLocalStorage.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercentualCategoria, resolveBudgetAmounts } from '@/utils/budgetUtils.js'

const DISMISS_STORAGE_KEY = 'pulso:dashboard:budget-alerts-dismissed'

const passou = (a) => a.status === 'estourado' || Number(a.percentualUsado) >= 100
const juntar = (nomes) => new Intl.ListFormat('pt-BR').format(nomes)

/** O que mais passou do limite em destaque; o resto numa frase. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function resumirAlertas(alertas) {
  const excesso = (a) => {
    const { gasto, limite } = resolveBudgetAmounts(a)
    return gasto - limite
  }
  const estourados = alertas.filter(passou).sort((a, b) => excesso(b) - excesso(a))
  const perto = alertas.filter((a) => !passou(a))
  const [maior] = estourados
  const principal = maior ?? perto[0]
  const frases = []
  if (estourados.length > 1) {
    const nomes = estourados.slice(1).map((a) => a.categoriaNome)
    frases.push(`${juntar(nomes)} também ${nomes.length > 1 ? 'passaram' : 'passou'}.`)
  }
  const quase = maior ? perto : perto.slice(1)
  if (quase.length) {
    frases.push(
      `Quase lá: ${juntar(quase.map((a) => `${a.categoriaNome} em ${formatPercentualCategoria(Number(a.percentualUsado) || 0)}`))}.`
    )
  }
  return {
    principal,
    titulo: maior
      ? `${maior.categoriaNome} passou ${formatCurrency(Math.max(0, excesso(maior)))} do limite`
      : `${principal.categoriaNome} já usou ${formatPercentualCategoria(Number(principal.percentualUsado) || 0)} do limite`,
    texto: frases.join(' '),
    grave: Boolean(maior),
  }
}

export function DashboardBudgetAlerts({ alertas = [], periodo }) {
  const [fechados, setFechados] = useLocalStorage(DISMISS_STORAGE_KEY, {})
  if (!alertas.length || (periodo && fechados[periodo])) return null

  const { principal, titulo, texto, grave } = resumirAlertas(alertas)
  return (
    <section className={`faixa${grave ? '' : ' faixa--alerta'}`} aria-label="Alertas de orçamento">
      <Tile estilo="claro" tamanho={48}>
        {resolveBadgeIcon(principal.categoriaIcone ?? 'CircleDollarSign', { size: 22 })}
      </Tile>
      <div className="faixa__texto">
        <strong>{titulo}</strong>
        {texto ? <p>{texto}</p> : null}
      </div>
      <div className="faixa__acoes">
        <Link to="/budget" className="btn-heroi btn-heroi--claro">
          Ver orçamento
        </Link>
        {periodo ? (
          <button
            type="button"
            className="faixa__fechar"
            aria-label="Fechar alertas de orçamento"
            onClick={() => setFechados((prev) => ({ ...prev, [periodo]: true }))}
          >
            <X size={18} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </section>
  )
}
