import api from './api'
import { getApiBaseUrl } from '@/utils/apiBaseUrl.js'

/** O tempo real só existe na área logada: carregá-lo aqui pesaria a homepage e a tela de entrar. */
const desligarTempoReal = () => import('./socketClient.js').then((m) => m.disconnectSocket()).catch(() => {})

export const register = async (data) => {
  const response = await api.post('/auth/register', data)
  return response.data
}

export const login = async ({ email, senha, lembrarMe }) => {
  const response = await api.post('/auth/login', {
    email: email.trim().toLowerCase(),
    senha,
    lembrarMe: Boolean(lembrarMe),
  })
  return response.data
}

export const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', {
    email: email.trim().toLowerCase(),
  })
  return response.data
}

export const validateResetToken = async (token) => {
  const response = await api.get(`/auth/reset-password/${encodeURIComponent(token)}`)
  return response.data
}

export const resetPassword = async ({ token, senha, confirmarSenha }) => {
  const response = await api.post(`/auth/reset-password/${encodeURIComponent(token)}`, {
    senha,
    confirmarSenha,
  })
  return response.data
}

export const refresh = async () => {
  const response = await api.post('/auth/refresh')
  return response.data
}

export const logout = async () => {
  try {
    await api.post('/auth/logout')
  } finally {
    desligarTempoReal()
  }
}

export const exchangeOAuth = async (exchange) => {
  const response = await api.post('/auth/oauth/exchange', { exchange })
  return response.data
}

export const getMe = async () => {
  const response = await api.get('/auth/me')
  return response.data.user
}

export const aceitarTermos = async () => {
  const response = await api.post('/auth/termos')
  return response.data.user
}

export const verifyEmail = async (token) => {
  const response = await api.get(`/auth/verify-email/${encodeURIComponent(token)}`)
  return response.data
}

export const resendVerification = async (email) => {
  const response = await api.post('/auth/resend-verification', { email })
  return response.data
}

export const loginWithGoogle = () => {
  window.location.href = `${getApiBaseUrl()}/auth/google`
}

/** @deprecated Sessão em cookies httpOnly — mantido para compatibilidade de chamadas existentes */
export const storeAuthTokens = () => {}

/** @deprecated Cookies httpOnly são limpos pelo backend em logout */
export const clearAuthTokens = () => {}
