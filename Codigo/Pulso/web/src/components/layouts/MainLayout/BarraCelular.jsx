import { NavLink } from 'react-router-dom'
import { ArrowLeftRight, BarChart3, Ellipsis, LayoutGrid } from 'lucide-react'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'

const Aba = ({ to, icone: Icone, children }) => (
  <NavLink to={to} className="barra-celular__item">
    <Icone size={21} aria-hidden="true" />
    {children}
  </NavLink>
)

/** Barra de baixo do celular, com o Pulsinho no meio. */
export function BarraCelular({ menuAberto, onMenu, assistenteAberto, onAssistente }) {
  return (
    <nav className="barra-celular" aria-label="Atalhos">
      <Aba to="/dashboard" icone={LayoutGrid}>
        Início
      </Aba>
      <Aba to="/transactions" icone={ArrowLeftRight}>
        Transações
      </Aba>
      <button
        type="button"
        className="barra-celular__pulsinho"
        onClick={onAssistente}
        aria-label="Falar com o Pulsinho"
        aria-expanded={assistenteAberto}
      >
        <Pulsinho tamanho={44} parado />
      </button>
      <Aba to="/reports" icone={BarChart3}>
        Relatórios
      </Aba>
      <button
        type="button"
        className="barra-celular__item"
        onClick={onMenu}
        aria-expanded={menuAberto}
        aria-haspopup="dialog"
      >
        <Ellipsis size={21} aria-hidden="true" />
        Menu
      </button>
    </nav>
  )
}
