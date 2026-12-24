import { periodoAtual } from '@/utils/transactionRecurrence.js'

/** O painel guarda até 12 meses para trás (mesma janela da API). */
export const INSIGHTS_MESES_PARA_TRAS = 12

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export const MES_VALIDO = /^\d{4}-(0[1-9]|1[0-2])$/

/** Soma (ou subtrai) meses a um `YYYY-MM`. */
export function somarMes(mes, passo) {
  const [ano, m] = mes.split('-').map(Number)
  const indice = ano * 12 + (m - 1) + passo
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`
}

/** `2026-12` → "dezembro de 2026". */
export function rotuloMes(mes) {
  const [ano, m] = mes.split('-').map(Number)
  return `${MESES[m - 1]} de ${ano}`
}

export function nomeDoMes(mes) {
  return MESES[Number(mes.split('-')[1]) - 1]
}

/** Primeiro mês navegável (12 meses antes do atual). */
export function mesMinimo(hoje = periodoAtual()) {
  return somarMes(hoje, -INSIGHTS_MESES_PARA_TRAS)
}

/** Mês vindo da URL, se válido e dentro da janela; senão o mês atual. */
export function mesDaUrl(valor, hoje = periodoAtual()) {
  if (!valor || !MES_VALIDO.test(valor)) return hoje
  if (valor > hoje || valor < mesMinimo(hoje)) return hoje
  return valor
}

/** `2026-12-05` → "05/12". */
export function diaMes(iso) {
  if (!iso) return ''
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

/** Faixas do score (mesmas do Dashboard). */
export function varianteDoScore(score) {
  if (score >= 70) return 'success'
  if (score >= 40) return 'warning'
  return 'danger'
}

export function textoVariacao(percentual) {
  if (percentual == null) return null
  const valor = Math.abs(Math.round(percentual))
  if (valor === 0) return 'igual ao mês anterior'
  return `${valor}% ${percentual > 0 ? 'a mais' : 'a menos'} que no mês anterior`
}

export const ROTULO_TIPO_SUGESTAO = {
  ORCAMENTO: 'Orçamento',
  META: 'Meta',
  LEMBRETE: 'Lembrete',
  GERAL: 'Dica',
}

/** Onde cada sugestão aplicada pode ser vista. */
export const LINK_TIPO_SUGESTAO = {
  ORCAMENTO: '/budget',
  META: '/goals',
  LEMBRETE: '/calendar',
}

export const PERGUNTA_CONTEUDOS = 'Quais conteúdos de educação financeira você me recomenda?'

/** Mensagem do erro da API (ou a padrão), com texto próprio para o freio de 5/min. */
export function mensagemDeErro(erro, padrao) {
  if (erro?.response?.status === 429) return 'Muitas tentativas seguidas. Aguarde um minuto e tente de novo.'
  return erro?.response?.data?.message ?? padrao
}
