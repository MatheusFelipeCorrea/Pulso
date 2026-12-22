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
