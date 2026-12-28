import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppSelector } from '@/store/hooks'
import { clearReturnPath, peekReturnPath, saveReturnPath } from '@/utils/returnPath.js'
export function ProtectedRoute() {
  const location = useLocation()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const sessionChecked = useAppSelector((state) => state.auth.sessionChecked)

  const destino = `${location.pathname}${location.search}${location.hash}`

  // já chegou a uma tela protegida: o destino guardado foi usado
  useEffect(() => {
    if (isAuthenticated) clearReturnPath()
  }, [isAuthenticated, destino])

  if (!sessionChecked) {
    return null
  }

  if (!isAuthenticated) {
    saveReturnPath(destino)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export function GuestRoute({ children }) {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const sessionChecked = useAppSelector((state) => state.auth.sessionChecked)

  if (!sessionChecked) {
    return null
  }

  if (isAuthenticated) {
    return <Navigate to={peekReturnPath() ?? DEFAULT_AUTHENTICATED_ROUTE} replace />
  }

  return children
}
