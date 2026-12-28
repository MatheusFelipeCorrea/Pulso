import api from './api.js'

const axiosConfig = (options = {}) => ({ signal: options.signal })

/** Painel de insights do mês (`mes` = YYYY-MM; sem ele, o mês atual). Gera no primeiro acesso. */
export async function obterPainel({ mes } = {}, options = {}) {
  const { data } = await api.get('/insights', { ...axiosConfig(options), params: mes ? { mes } : undefined })
  return data
}

/** Gera de novo o painel do mês, sem limite mensal (só o freio de 5 por minuto). */
export async function regenerarPainel({ mes } = {}, options = {}) {
  const { data } = await api.post('/insights/regenerar', mes ? { mes } : {}, axiosConfig(options))
  return data
}

/** Evolução do score nos últimos `dias` (1–90): `{ pontos: [{ data, score }] }`. */
export async function obterHistoricoScore({ dias = 30 } = {}, options = {}) {
  const { data } = await api.get('/insights/score', { ...axiosConfig(options), params: { dias } })
  return data.pontos ?? []
}

/** "Aplicar sugestão": cria orçamento, meta ou lembrete. Devolve `{ status, tipo, referenciaId }`. */
export async function aplicarSugestao({ mes, chave }, options = {}) {
  const { data } = await api.post('/insights/sugestoes/aplicar', { mes, chave }, axiosConfig(options))
  return data
}

export async function dispensarSugestao({ mes, chave }, options = {}) {
  const { data } = await api.post('/insights/sugestoes/dispensar', { mes, chave }, axiosConfig(options))
  return data
}
