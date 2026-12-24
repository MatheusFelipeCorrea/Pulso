import api from './api.js'

const axiosConfig = (options = {}) => ({
  signal: options.signal,
})

/** Quiz de hoje: cria na primeira chamada do dia e devolve sempre o mesmo depois. */
export async function obterQuizDeHoje(options = {}) {
  const { data } = await api.get('/gamification/quiz/hoje', axiosConfig(options))
  return data
}

/** `escolha` null = pulou. Devolve `{ correta, indiceCorreto, explicacao, xpGanho, concluido, resultado? }`. */
export async function responderQuiz({ ordem, escolha }, options = {}) {
  const { data } = await api.post('/gamification/quiz/hoje/respostas', { ordem, escolha }, axiosConfig(options))
  return data
}

/** Tudo da tela /achievements em uma chamada: { ativa, streak, xp, conquistas, desafio, quizHoje, dica, atividade }. */
export async function obterResumo(options = {}) {
  const { data } = await api.get('/gamification/resumo', axiosConfig(options))
  return data
}

/** Ganhos de XP dos últimos dias (1–30), mais recentes primeiro. */
export async function obterHistoricoXp({ dias = 7 } = {}, options = {}) {
  const { data } = await api.get('/gamification/historico', { ...axiosConfig(options), params: { dias } })
  return data
}

/** Ranking brasileiro do Pulso: `periodo` = `semana` (XP dos últimos 7 dias) ou `geral` (XP total). */
export async function obterRanking({ periodo = 'semana' } = {}, options = {}) {
  const { data } = await api.get('/gamification/ranking', { ...axiosConfig(options), params: { periodo } })
  return data
}

/** Catálogo das conquistas com status e progresso do usuário. */
export async function listarConquistas(options = {}) {
  const { data } = await api.get('/gamification/conquistas', axiosConfig(options))
  return data
}

/** Desafios mensais já encerrados e o atual. */
export async function listarDesafios({ limite = 12 } = {}, options = {}) {
  const { data } = await api.get('/gamification/desafios', { ...axiosConfig(options), params: { limite } })
  return data
}

export async function obterPreferencias(options = {}) {
  const { data } = await api.get('/gamification/preferencias', axiosConfig(options))
  return data
}

/** Liga ou desliga o módulo. Ao religar, o streak recomeça do zero (XP, elo e conquistas ficam). */
export async function atualizarPreferencias({ ativa }, options = {}) {
  const { data } = await api.patch('/gamification/preferencias', { ativa }, axiosConfig(options))
  return data
}
