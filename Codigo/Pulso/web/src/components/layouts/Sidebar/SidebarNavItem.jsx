import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { estaEm } from './useSidebarState'

const corDe = (cor) => ({ '--cor': `var(--ds-mod-${cor}-solid)`, '--cor-fio': `var(--ds-mod-${cor})` })

const primeiraMaiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)
const resumo = (filhos) =>
  primeiraMaiuscula(
    filhos
      .slice(0, 3)
      .map((f) => f.curto)
      .join(', ')
  )

/** Página do menu. `filho` usa o ícone de fio; o nível de cima usa o quadradinho colorido. */
function Pagina({ item, cor, collapsed, filho = false }) {
  const { pathname } = useLocation()
  const Icone = item.icon
  const ativo = estaEm(item.path, pathname)
  const link = (
    <NavLink
      to={item.path}
      aria-label={collapsed ? item.label : undefined}
      aria-current={ativo ? 'page' : undefined}
      className={cn('menu-item', filho && 'menu-item--filho', ativo && 'menu-item--ativo')}
      style={corDe(cor)}
    >
      <span className={filho ? 'menu-item__fio' : 'menu-item__tile'}>
        <Icone size={filho ? 19 : 18} strokeWidth={2} aria-hidden="true" />
      </span>
      {collapsed ? null : <span className="menu-item__nome">{item.label}</span>}
    </NavLink>
  )
  return collapsed ? (
    <Tooltip content={item.label} position="right" bare>
      {link}
    </Tooltip>
  ) : (
    link
  )
}

function Grupo({ item, collapsed, aberto, onToggle }) {
  const Icone = item.icon
  const painelId = `menu-${item.id}`
  const filhos = item.children.map((child) => (
    <Pagina key={child.id} item={child} cor={item.cor} collapsed={collapsed} filho />
  ))

  if (collapsed) {
    return (
      <div className="menu-grupo menu-grupo--aberto" role="group" aria-label={item.label}>
        {filhos}
      </div>
    )
  }

  return (
    <div className={cn('menu-grupo', aberto && 'menu-grupo--aberto')}>
      <button
        type="button"
        className="menu-item menu-item--grupo"
        style={corDe(item.cor)}
        onClick={onToggle}
        aria-expanded={aberto}
        aria-controls={painelId}
      >
        <span className="menu-item__tile">
          <Icone size={18} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="menu-item__nome">
          {item.label}
          {aberto ? null : <span className="menu-item__resumo">{resumo(item.children)}</span>}
        </span>
        <ChevronDown size={16} className="menu-item__seta" aria-hidden="true" />
      </button>
      {/* fechado, sai da ordem do Tab e do leitor de tela, mas ainda anima */}
      <div id={painelId} className="menu-grupo__filhos" inert={!aberto}>
        <div>{filhos}</div>
      </div>
    </div>
  )
}

export function SidebarNavItem({ item, collapsed, aberto, onToggle }) {
  if (item.path) return <Pagina item={item} cor={item.cor} collapsed={collapsed} />
  return <Grupo item={item} collapsed={collapsed} aberto={aberto} onToggle={onToggle} />
}
