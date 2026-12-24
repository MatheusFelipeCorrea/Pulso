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
