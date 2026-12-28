import api from './api.js'

const perfil = ({ data }) => data.perfil

export const obterPerfil = (options = {}) => api.get('/perfil', { signal: options.signal }).then(perfil)
export const atualizarPerfil = (dados) => api.patch('/perfil', dados).then(perfil)

export const enviarFoto = (arquivo) => {
  const form = new FormData()
  form.append('imagem', arquivo)
  return api.post('/perfil/foto', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(perfil)
}
export const removerFoto = () => api.delete('/perfil/foto').then(perfil)

export const trocarSenha = (dados) => api.post('/perfil/senha', dados)
export const definirSenha = (dados) => api.post('/perfil/senha/definir', dados).then(perfil)

export const listarSessoes = () => api.get('/perfil/sessoes').then(({ data }) => data.sessoes)
export const encerrarSessao = (id) => api.delete(`/perfil/sessoes/${encodeURIComponent(id)}`)
export const encerrarOutrasSessoes = () => api.delete('/perfil/sessoes')

export const obterUrlGoogle = (senhaAtual) => api.post('/perfil/google/url', { senhaAtual }).then(({ data }) => data.url)
export const confirmarGoogle = (token) => api.post('/perfil/google/confirmar', { token }).then(perfil)
export const desconectarGoogle = (senhaAtual) => api.delete('/perfil/google', { data: { senhaAtual } }).then(perfil)

export const obterReceitas = () => api.get('/perfil/receitas').then(({ data }) => data.receitas)
export const atualizarReceitas = (dados) => api.patch('/perfil/receitas', dados).then(({ data }) => data.receitas)

export const obterPreferenciasUsuario = () => api.get('/perfil/preferencias').then(({ data }) => data.preferencias)
export const atualizarPreferenciasUsuario = (dados) =>
  api.patch('/perfil/preferencias', dados).then(({ data }) => data.preferencias)

export const baixarDados = () => api.get('/perfil/dados', { responseType: 'blob' }).then(({ data }) => data)

export const excluirConta = (dados) => api.delete('/perfil', { data: dados })
