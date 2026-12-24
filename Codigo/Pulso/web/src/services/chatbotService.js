import api from './api.js'

const axiosConfig = (options = {}) => ({ signal: options.signal })

// O usuário vem sempre do token: nenhuma chamada envia usuarioId nem valores de lançamento (RN-130, RN-183).

export async function listarConversas(options = {}) {
  const { data } = await api.get('/chatbot/conversas', axiosConfig(options))
  return data.conversas ?? []
}

export async function criarConversa({ titulo } = {}, options = {}) {
  const { data } = await api.post('/chatbot/conversas', titulo ? { titulo } : {}, axiosConfig(options))
  return data
}

export async function renomearConversa(id, titulo, options = {}) {
  const { data } = await api.patch(`/chatbot/conversas/${id}`, { titulo }, axiosConfig(options))
  return data
}

export async function excluirConversa(id, options = {}) {
  await api.delete(`/chatbot/conversas/${id}`, axiosConfig(options))
}

/** Devolve `{ conversa, mensagens }`. */
export async function listarMensagens(id, options = {}) {
  const { data } = await api.get(`/chatbot/conversas/${id}/mensagens`, axiosConfig(options))
  return data
}

/** Devolve `{ conversa, mensagemUsuario, resposta }`. Sem `conversaId`, cria uma conversa nova. */
export async function enviarMensagem({ conversaId, mensagem }, options = {}) {
  const corpo = conversaId ? { conversaId, mensagem } : { mensagem }
  const { data } = await api.post('/chatbot/mensagens', corpo, axiosConfig(options))
  return data
}

/** Foto de cupom (JPG, PNG ou WEBP, até 5 MB). Devolve `{ conversa, mensagemUsuario, resposta }`. */
export async function enviarCupom({ arquivo, conversaId }, options = {}) {
  const formData = new FormData()
  formData.append('imagem', arquivo)
  if (conversaId) formData.append('conversaId', conversaId)
  const { data } = await api.post('/chatbot/cupom', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    signal: options.signal,
  })
  return data
}

/** Confirma as prévias pendentes da mensagem. Devolve `{ criados, falhas, mensagem }`. */
export async function confirmarLancamentos({ conversaId, mensagemId, previaIds }, options = {}) {
  const corpo = previaIds?.length ? { conversaId, mensagemId, previaIds } : { conversaId, mensagemId }
  const { data } = await api.post('/chatbot/lancamentos', corpo, axiosConfig(options))
  return data
}

/** Desfaz o último lote criado pelo chat (até 24 h). Devolve `{ removidas, mensagem }`. */
export async function desfazerLancamentos({ conversaId, mensagemId }, options = {}) {
  const { data } = await api.post('/chatbot/lancamentos/desfazer', { conversaId, mensagemId }, axiosConfig(options))
  return data
}

/** Confirma aporte ou lembrete proposto pelo assistente. Devolve `{ mensagem }`. */
export async function confirmarAcao({ conversaId, mensagemId }, options = {}) {
  const { data } = await api.post('/chatbot/acoes/confirmar', { conversaId, mensagemId }, axiosConfig(options))
  return data
}

/** Descarta prévias ou ação pendentes. Devolve `{ mensagem }`. */
export async function descartarPendentes({ conversaId, mensagemId }, options = {}) {
  const { data } = await api.post('/chatbot/acoes/descartar', { conversaId, mensagemId }, axiosConfig(options))
  return data
}

export async function listarAtalhos(options = {}) {
  const { data } = await api.get('/chatbot/atalhos', axiosConfig(options))
  return data.atalhos ?? []
}
