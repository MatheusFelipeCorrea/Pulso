import api from './api.js'

/** RF-144 — revisão da última semana fechada. */
export async function obterRevisao(options = {}) {
  const { data } = await api.get('/revisao-semanal', { signal: options.signal })
  return data
}

export async function confirmarTransacoes(semanaInicio, transacaoIds) {
  const { data } = await api.post('/revisao-semanal/confirmar', { semanaInicio, transacaoIds })
  return data
}

export async function concluirRevisao(semanaInicio) {
  const { data } = await api.post('/revisao-semanal/concluir', { semanaInicio })
  return data
}
