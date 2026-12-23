import { MESES_LONGOS, RECURSO_RELATORIO, REPORT_PERIODOS, formatMesEixo, somarMeses } from '@/utils/reportUtils.js'

export const SEM_MOVIMENTO = 'Sem movimentações neste período'

export const TIPO_TRANSACAO_LABEL = {
  RECEITA: 'Receita',
  DESPESA: 'Despesa',
  TRANSFERENCIA: 'Transferência',
}

/** Sufixo do arquivo: `2026-12`, `2026-07_a_2026-12` ou `2026`. */
export function sufixoArquivo({ periodo, mes, ano }) {
  if (periodo === 'ano') return ano
  if (periodo === 'mes') return mes
  const meses = REPORT_PERIODOS.find((p) => p.value === periodo)?.meses ?? 1
  return `${somarMeses(mes, -(meses - 1))}_a_${mes}`
}

export function nomeArquivo(prefixo, filtro, extensao) {
  return `${prefixo}-${sufixoArquivo(filtro)}.${extensao}`
}

/** "05/12/2026" a partir de "2026-12-05". */
export function formatDataBR(data) {
  if (!data) return ''
  const [a, m, d] = data.split('-')
  return `${d}/${m}/${a}`
}

/** "Dez/2026" a partir de "2026-12". */
export function formatMesLongo(mes) {
  return `${formatMesEixo(mes)}/${mes.slice(0, 4)}`
}

export function nomeMesCompleto(mes) {
  const [a, m] = mes.split('-').map(Number)
  return `${MESES_LONGOS[m - 1]} de ${a}`
}

export function rotuloRecurso(recurso, recursoDestino) {
  const origem = RECURSO_RELATORIO[recurso]?.label ?? recurso ?? ''
  if (!recursoDestino) return origem
  return `${origem} → ${RECURSO_RELATORIO[recursoDestino]?.label ?? recursoDestino}`
}

/** "dd/mm/aaaa hh:mm" no fuso do navegador. */
export function formatDataHoraGeracao(data = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(data.getDate())}/${pad(data.getMonth() + 1)}/${data.getFullYear()} ${pad(data.getHours())}:${pad(data.getMinutes())}`
}

/** Linha "plana" de uma transação, usada no CSV e na aba Transações. */
export function linhaTransacao(tx) {
  return {
    data: tx.data,
    descricao: tx.descricao ?? '',
    tipo: TIPO_TRANSACAO_LABEL[tx.tipo] ?? tx.tipo,
    categoria: tx.categoria?.nome ?? '',
    recurso: rotuloRecurso(tx.recurso, tx.recursoDestino),
    valor: Number(tx.valor),
    tags: (tx.tags ?? []).join(', '),
  }
}
