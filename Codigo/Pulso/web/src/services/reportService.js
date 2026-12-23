import api from './api.js'

export async function obterResumo(params = {}, config = {}) {
  const { data } = await api.get('/reports/resumo', { params, ...config })
  return data
}

export async function obterAnaliseCategoria(categoriaId, params = {}, config = {}) {
  const { data } = await api.get(`/reports/categorias/${encodeURIComponent(categoriaId)}`, {
    params,
    ...config,
  })
  return data
}

export async function listarTransacoesExportacao(params = {}, config = {}) {
  const { data } = await api.get('/reports/transacoes', { params, ...config })
  return data
}
