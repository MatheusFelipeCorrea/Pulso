import { formatPercent } from './formatPercent.js'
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

const formatadorMes = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
})

/** Mês atual (`YYYY-MM`) no fuso de São Paulo, o mesmo que a API usa. */
export function mesAtual(agora = new Date()) {
  const partes = Object.fromEntries(formatadorMes.formatToParts(agora).map(({ type, value }) => [type, value]))
  return `${partes.year}-${partes.month}`
}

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
export function mesMinimo(hoje = mesAtual()) {
  return somarMes(hoje, -INSIGHTS_MESES_PARA_TRAS)
}

/** Mês vindo da URL, se válido e dentro da janela; senão o mês atual. */
export function mesDaUrl(valor, hoje = mesAtual()) {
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
  if (score >= 81) return 'success'
  if (score >= 61) return 'good'
  if (score <= 40) return 'danger'
  return 'warning'
}

const FAIXAS_DO_SCORE = {
  success: { rotulo: 'Excelente', cor: 'var(--ds-color-success)', tom: 'success' },
  good: { rotulo: 'Bom', cor: 'var(--ds-color-success)', tom: 'success' },
  warning: { rotulo: 'Regular', cor: 'var(--ds-color-warning)', tom: 'amber' },
  danger: { rotulo: 'Atenção', cor: 'var(--ds-color-danger)', tom: 'danger' },
}

/** Rótulo e cor do score, iguais aos do Dashboard. */
export function faixaDoScore(score) {
  return FAIXAS_DO_SCORE[varianteDoScore(score)]
}

export function textoVariacao(percentual) {
  if (percentual == null) return null
  const valor = Math.abs(Number(percentual))
  if (formatPercent(valor) === '0%') return 'igual ao mês anterior'
  return `${formatPercent(valor)} ${percentual > 0 ? 'a mais' : 'a menos'} que no mês anterior`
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

const round1 = (n) => Math.round(Number(n) * 10) / 10

/** Renda de referência do mês: o que entrou, ou a renda planejada quando ainda não houve receita. */
export function rendaDoPainel(painel) {
  if (painel?.renda?.referencia > 0) {
    return {
      valor: Number(painel.renda.referencia),
      fonte: painel.renda.fonte ?? 'receitas',
      gastoSobreRenda: painel.renda.gastoSobreRenda,
    }
  }
  const receitas = Number(painel?.resumo?.receitas) || 0
  const despesas = Number(painel?.resumo?.despesas) || 0
  if (receitas <= 0) return { valor: 0, fonte: 'nenhuma', gastoSobreRenda: null }
  return { valor: receitas, fonte: 'receitas', gastoSobreRenda: round1((despesas / receitas) * 100) }
}

export function percentualDaRenda(valor, renda) {
  if (!(renda > 0) || valor == null) return null
  return round1((Number(valor) / renda) * 100)
}

export function textoPercentual(valor) {
  if (valor == null || Number.isNaN(Number(valor))) return '—'
  return `${Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

/** Frase amigável: quanto da renda o mês já consumiu. */
export function fraseDaRenda({ renda, despesas }) {
  if (!(renda > 0)) return 'Ainda não há renda registrada neste mês para comparar com os gastos.'
  const porCem = Math.round((Number(despesas) / renda) * 100)
  if (Number(despesas) > Number(renda)) {
    return `A cada R$ 100 que entraram, saíram R$ ${porCem}. Os gastos passaram da renda.`
  }
  if (porCem >= 90) return `A cada R$ 100 que entraram, R$ ${porCem} já foram para gastos. Sobrou pouco fôlego.`
  if (porCem >= 70) return `A cada R$ 100 que entraram, R$ ${porCem} foram para gastos. Dá para olhar onde apertar.`
  return `A cada R$ 100 que entraram, R$ ${porCem} foram para gastos. Ainda sobra espaço na renda.`
}

const FRASE_DE_TOTAIS =
  /recebeu R\$|gastou R\$|despesas somam|receitas de R\$|saldo (atual |de |está)|saldo negativo em R\$/i

const frasesDe = (texto) =>
  String(texto ?? '')
    .split(/(?<=[.!?])\s+/)
    .map((frase) => frase.trim())
    .filter(Boolean)

const minuscula = (texto) => {
  const valor = String(texto ?? '').trim()
  if (!valor) return ''
  return valor.charAt(0).toLowerCase() + valor.slice(1)
}

/**
 * Leitura curta do mês: tira os totais que o topo já mostra e, se faltar,
 * aponta o primeiro passo. Painéis antigos da IA continuam legíveis.
 */
export function leituraDoMes(painel) {
  const original = String(painel?.resumo?.texto ?? '').trim()
  const uteis = frasesDe(original).filter((frase) => !FRASE_DE_TOTAIS.test(frase))
  const passo = painel?.sugestoes?.find((item) => item?.titulo && (item.status ?? 'PENDENTE') === 'PENDENTE')?.titulo
  const acao = passo ? `O primeiro passo: ${minuscula(passo)}.` : ''

  if (uteis.length) {
    const base = uteis.slice(0, 2).join(' ')
    if (acao && !/primeiro passo|segure |crie |olhe |reduza /i.test(base)) return `${base} ${acao}`
    return base
  }

  const partes = []
  const variacao = painel?.resumo?.variacaoDespesas
  if (variacao != null) {
    const n = formatPercent(Math.abs(Number(variacao)))
    partes.push(
      n === '0%'
        ? 'As despesas ficaram iguais às do mês anterior.'
        : `As despesas ${Number(variacao) > 0 ? 'subiram' : 'caíram'} ${n} em relação ao mês anterior.`
    )
  }
  const maior = painel?.categorias?.[0]
  if (maior?.nome && Number(maior.atual) > 0) partes.push(`O maior peso foi ${maior.nome}.`)
  if (acao) partes.push(acao)
  return partes.slice(0, 2).join(' ') || original
}

/** Mensagem do erro da API (ou a padrão), com texto próprio para o freio de 5/min. */
export function mensagemDeErro(erro, padrao) {
  if (erro?.response?.status === 429) return 'Muitas tentativas seguidas. Aguarde um minuto e tente de novo.'
  return erro?.response?.data?.message ?? padrao
}
