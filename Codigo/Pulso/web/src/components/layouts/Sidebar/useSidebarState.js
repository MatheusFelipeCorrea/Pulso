import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { SIDEBAR_NAV } from '@/config/sidebarNavigation'
import { useModulosEscondidos } from '@/hooks/useModulosEscondidos.js'
import { useAppSelector } from '@/store/hooks'
import { filterSidebarNavForUser } from '@/utils/transportUtils.js'

const STORAGE_KEY = 'sidebar_collapsed'

const semAcento = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()

/** A tela atual é esta página ou algo dentro dela (/trips/123 continua em Viagens). */
export const estaEm = (path, pathname) => pathname === path || pathname.startsWith(`${path}/`)

/** Itens que combinam com a busca; achar o nome do grupo traz o grupo inteiro. */
export function filtrarMenu(menu, busca) {
  const query = semAcento(busca)
  if (!query) return menu
  return menu
    .map((item) => {
      const combina = semAcento(item.label).includes(query)
      if (item.path || combina) return combina ? item : null
      const children = item.children.filter((child) => semAcento(child.label).includes(query))
      return children.length ? { ...item, children } : null
    })
    .filter(Boolean)
}

/** Tira do menu o que a pessoa desligou; grupo que ficou vazio sai junto. */
export function tirarEscondidos(menu, escondidos) {
  if (!escondidos.length) return menu
  return menu
    .map((item) =>
      item.children ? { ...item, children: item.children.filter((c) => !escondidos.includes(c.id)) } : item
    )
    .filter((item) => item.path || item.children.length)
}

const lerRecolhido = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function useSidebarState() {
  const { pathname } = useLocation()
  const user = useAppSelector((state) => state.auth.user)
  const [escondidos] = useModulosEscondidos()
  const menu = useMemo(
    () => tirarEscondidos(filterSidebarNavForUser(SIDEBAR_NAV, user), escondidos),
    [user, escondidos]
  )
  const [isCollapsed, setIsCollapsed] = useState(lerRecolhido)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [openGroup, setOpenGroup] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(isCollapsed))
    } catch {
      // sem armazenamento, a escolha vale só nesta visita
    }
  }, [isCollapsed])

  // Ao trocar de tela: abre o grupo dela e fecha o menu do celular
  const [telaVista, setTelaVista] = useState(null)
  if (telaVista !== pathname) {
    setTelaVista(pathname)
    const grupo = menu.find((item) => item.children?.some((child) => estaEm(child.path, pathname)))
    if (grupo) setOpenGroup(grupo.id)
    setMobileOpen(false)
    setSearchQuery('')
  }

  const toggleGroup = useCallback((id) => setOpenGroup((atual) => (atual === id ? null : id)), [])
  const filteredNav = useMemo(() => filtrarMenu(menu, searchQuery), [menu, searchQuery])

  return {
    isCollapsed,
    mobileOpen,
    searchQuery,
    filteredNav,
    isGroupOpen: (id) => Boolean(searchQuery.trim()) || openGroup === id,
    setSearchQuery,
    toggleCollapse: useCallback(() => setIsCollapsed((atual) => !atual), []),
    toggleGroup,
    openMobile: useCallback(() => setMobileOpen(true), []),
    closeMobile: useCallback(() => setMobileOpen(false), []),
  }
}
