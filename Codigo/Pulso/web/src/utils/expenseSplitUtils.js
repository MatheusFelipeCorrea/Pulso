import { roundMoney } from './debtBalanceUtils.js'

export function splitEqual(valorTotal, n) {
  if (n <= 0) return []

  const totalCentavos = Math.round(Number(valorTotal) * 100)
  const baseCentavos = Math.floor(totalCentavos / n)
  const resto = totalCentavos - baseCentavos * n

  return Array.from({ length: n }, (_, index) => {
    const centavos = index < resto ? baseCentavos + 1 : baseCentavos
    return roundMoney(centavos / 100)
  })
}

export function validarSomaPersonalizada(valorTotal, valores) {
  const somaCentavos = valores.reduce((acc, valor) => acc + Math.round(Number(valor) * 100), 0)
  const totalCentavos = Math.round(Number(valorTotal) * 100)
  return somaCentavos === totalCentavos
}

/** Quem pagou a conta não aparece na própria lista de participantes do card (não deve a si mesmo). */
export function getParticipantesVisiveis(divisao) {
  return (divisao?.participantes ?? []).filter((participante) => !participante.pagouAConta)
}

export function getPagador(divisao) {
  return divisao?.pagador ?? (divisao?.participantes ?? []).find((p) => p.pagouAConta) ?? null
}

const normalizarNome = (nome) => String(nome ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
const centavos = (valor) => Math.round(Number(valor ?? 0) * 100)

/** Compara o formulário com a divisão salva: valor total, tipo, participantes, pagador e valores personalizados. */
export function divisaoEstruturaMudou(divisao, payload) {
  if (!divisao) return true
  const participantes = divisao.participantes ?? []
  const outros = participantes.filter((p) => !p.ehOrganizador)
  const organizador = participantes.find((p) => p.ehOrganizador)
  const pagador = getPagador(divisao)
  const pagoPorAtual = pagador?.ehOrganizador ? 'voce' : normalizarNome(pagador?.nome)
  const pagoPorNovo = String(payload.pagoPor ?? '').toUpperCase() === 'VOCE' ? 'voce' : normalizarNome(payload.pagoPor)
  const novos = payload.participantes ?? []

  if (centavos(payload.valorTotal) !== centavos(divisao.valorTotal)) return true
  if (payload.tipo !== divisao.tipo) return true
  if (pagoPorNovo !== pagoPorAtual) return true
  if (novos.length !== outros.length) return true
  if (novos.some((p, index) => normalizarNome(p.nome) !== normalizarNome(outros[index]?.nome))) return true

  if (payload.tipo === 'PERSONALIZADA') {
    if (novos.some((p, index) => centavos(p.valor) !== centavos(outros[index]?.valor))) return true
    if (centavos(payload.valorOrganizador) !== centavos(organizador?.valor)) return true
  }

  return false
}

/**
 * Na edição só reenvia participantes/valores quando a estrutura mudou: reenviar recria as linhas,
 * o que falha com pagamento já registrado e solta os lembretes de cobrança.
 */
export function montarPayloadEdicaoDivisao(divisao, payload) {
  if (divisaoEstruturaMudou(divisao, payload)) return payload
  // eslint-disable-next-line no-unused-vars
  const { valorTotal, tipo, participantes, pagoPor, valorOrganizador, ...resto } = payload
  return resto
}

/** Nas divisões em aberto, quanto cada pessoa te deve e quanto você deve para cada uma, do maior para o menor. */
export function quemDevePraQuem(divisoes = []) {
  const vem = new Map()
  const sai = new Map()
  const somar = (mapa, nome, valor) => {
    const chave = normalizarNome(nome)
    const atual = mapa.get(chave) ?? { nome, valor: 0 }
    mapa.set(chave, { ...atual, valor: roundMoney(atual.valor + Number(valor ?? 0)) })
  }
  for (const divisao of divisoes) {
    const pagador = getPagador(divisao)
    for (const p of getParticipantesVisiveis(divisao)) {
      if (p.status === 'PAGO') continue
      if (pagador?.ehOrganizador) somar(vem, p.nome, p.valor)
      else if (p.ehOrganizador && pagador) somar(sai, pagador.nome, p.valor)
    }
  }
  const lista = (mapa) => [...mapa.values()].filter((p) => p.valor > 0).sort((a, b) => b.valor - a.valor)
  return { vem: lista(vem), sai: lista(sai) }
}

/** Nomes de quem já dividiu conta com a pessoa, para escolher sem digitar. */
export function pessoasConhecidas(divisoes = []) {
  const nomes = new Map()
  divisoes
    .flatMap((d) => d.participantes ?? [])
    .filter((p) => !p.ehOrganizador)
    .forEach((p) => nomes.set(normalizarNome(p.nome), nomes.get(normalizarNome(p.nome)) ?? p.nome))
  return [...nomes.values()]
}

export const mesmoNome = (a, b) => normalizarNome(a) === normalizarNome(b)
