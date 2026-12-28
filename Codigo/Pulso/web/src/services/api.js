import axios from 'axios'
import { getApiBaseUrl } from '@/utils/apiBaseUrl.js'
import { hasSessionHint } from '@/utils/sessionHint.js'
import { saveReturnPath } from '@/utils/returnPath.js'

const api = axios.create({
    baseURL: getApiBaseUrl(),
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
})

const baseURL = getApiBaseUrl()

let refreshPromise = null

/** Rotas públicas — não forçar reload para /login (evita loop com AuthBootstrap). */
const GUEST_PATH_PREFIXES = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/auth/callback',
    '/verify-email',
    '/termos',
    '/privacidade',
    '/design-system',
]

const isGuestRoute = () => {
    if (typeof window === 'undefined') return false
    const { pathname } = window.location
    if (pathname === '/') return true
    return GUEST_PATH_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
}

const postRefresh = () => axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true })

/** Um refresh por vez, também entre abas: reusar o token antigo revoga todas as sessões. */
export const refreshSession = () => {
    if (!refreshPromise) {
        const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined
        refreshPromise = Promise.resolve(locks ? locks.request('pulso:refresh', postRefresh) : postRefresh())
            .finally(() => {
                refreshPromise = null
            })
    }
    return refreshPromise
}

const redirectToLogin = () => {
    if (isGuestRoute()) return
    saveReturnPath(`${window.location.pathname}${window.location.search ?? ''}`)
    window.location.href = '/login'
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config
        const requestUrl = originalRequest?.url || ''
        const isRefreshRequest = requestUrl.includes('/auth/refresh')
        const isSessionProbeRequest = requestUrl.includes('/auth/me')
        const isAuthRequest =
            requestUrl.includes('/auth/login') ||
            requestUrl.includes('/auth/register') ||
            requestUrl.includes('/auth/forgot-password') ||
            requestUrl.includes('/auth/reset-password') ||
            requestUrl.includes('/auth/oauth/exchange') ||
            isRefreshRequest ||
            // visitante sem sessão anterior: o /me não tenta refresh
            (isSessionProbeRequest && !hasSessionHint())

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !isAuthRequest
        ) {
            originalRequest._retry = true

            try {
                await refreshSession()
                return api(originalRequest)
            } catch (refreshError) {
                // no bootstrap quem decide é a rota: a homepage não pode pular para o login
                if (!isSessionProbeRequest) redirectToLogin()
                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
)

export default api
