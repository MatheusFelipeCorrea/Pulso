import { mascararValor } from '@/design-system/utils/valoresOcultos.js'
/** Textos do desafio mensal (PULSO-TASK-264), a partir de `resumo.desafio` da API. */

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export const nomeDoMes = (mes) => MESES[Number(mes) - 1] ?? ''

const numero = (valor) => Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const moeda = (valor) => mascararValor(Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
const plural = (n, singular, pluralForma) => (Number(n) === 1 ? singular : pluralForma)

const FORMATOS = {
  BRL: (atual, alvo) => `${moeda(atual)} de ${moeda(alvo)}`,
  PERCENT: (atual, alvo) => `${numero(atual)}% de ${numero(alvo)}%`,
  DIAS: (atual, alvo) => `${numero(atual)} de ${numero(alvo)} ${plural(alvo, 'dia', 'dias')}`,
  ORCAMENTOS: (atual, alvo) => `${numero(atual)} de ${numero(alvo)} ${plural(alvo, 'orçamento', 'orçamentos')}`,
  QUIZZES: (atual, alvo) => `${numero(atual)} de ${numero(alvo)} ${plural(alvo, 'quiz', 'quizzes')}`,
  PARCELAS: (atual, alvo) => `${numero(atual)} de ${numero(alvo)} ${plural(alvo, 'parcela', 'parcelas')}`,
}

/** "R$ 300,50 de R$ 340,00", "3 de 15 dias"… Para limites ("gaste até"), o alvo é o teto. */
export const textoDoProgresso = (desafio) =>
  (FORMATOS[desafio.unidade] ?? ((a, b) => `${numero(a)} de ${numero(b)}`))(desafio.atual, desafio.alvo)

export const textoDeDiasRestantes = (dias) => {
  if (dias <= 0) return 'Último dia'
  return `${dias} ${plural(dias, 'dia restante', 'dias restantes')}`
}

export const DIFICULDADES = {
  FACIL: 'Fácil',
  MEDIO: 'Médio',
  DIFICIL: 'Difícil',
}

/** Situação para o selo do banner: texto e tom (`success`, `warning`, `danger`, `neutral`). */
export const situacaoDoDesafio = (desafio) => {
  switch (desafio.situacao) {
    case 'CONCLUIDO':
      return { texto: 'Concluído', tom: 'success' }
    case 'CUMPRINDO':
      return { texto: 'Dentro do limite, segura até o fim do mês', tom: 'success' }
    case 'PERDIDO':
      return { texto: 'Passou do limite deste mês', tom: 'danger' }
    case 'NAO_CONCLUIDO':
      return { texto: 'Não deu dessa vez', tom: 'neutral' }
    default:
      return null
  }
}
