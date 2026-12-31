/** Funções puras do assistente (PULSO-EPIC-015): agrupamento do histórico, estados das prévias e erros. */

export const MAX_CARACTERES = 1000

/** Avisa as telas abertas (ex.: Dashboard) que o assistente gravou ou desfez lançamentos. */
export const EVENTO_DADOS_ATUALIZADOS = 'pulso:dados-atualizados'
export const MAX_FOTO_BYTES = 5 * 1024 * 1024
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
export const TITULO_LANCAMENTO_RAPIDO = 'Lançamentos rápidos'

export const ROTULO_STATUS = {
  PENDENTE: 'Esperando você confirmar',
  CONFIRMADA: 'Anotado',
  DESCARTADA: 'Descartado',
  DESFEITA: 'Desfeito',
}

export const ROTULO_RECURSO = {
  DINHEIRO: 'Dinheiro',
  VA: 'Vale alimentação',
  VR: 'Vale refeição',
  VT: 'Vale transporte',
  POUPANCA: 'Poupança',
}

export const ROTULO_VEREDITO = {
  CABE: 'Cabe no mês',
  APERTADO: 'Cabe, mas fica apertado',
  NAO_CABE: 'Não cabe agora',
  SEM_BASE: 'Falta informação pra eu dizer',
}

export function mensagemDeErro(erro, padrao) {
  const mensagem = erro?.response?.data?.message
  if (erro?.response?.status === 429) {
    return typeof mensagem === 'string' && mensagem.trim()
      ? mensagem
      : 'Foi muita mensagem seguida. Espera um minuto e tenta de novo.'
  }
  return mensagem ?? padrao
}

const inicioDoDia = (data) => new Date(data.getFullYear(), data.getMonth(), data.getDate())

/** Agrupa as conversas (já ordenadas, mais recentes primeiro) em Hoje, Ontem, 7 dias e mais antigas. */
export function agruparConversas(conversas, agora = new Date()) {
  const hoje = inicioDoDia(agora)
  const ontem = new Date(hoje)
  ontem.setDate(ontem.getDate() - 1)
  const semana = new Date(hoje)
  semana.setDate(semana.getDate() - 7)

  const grupos = [
    { id: 'hoje', rotulo: 'Hoje', itens: [] },
    { id: 'ontem', rotulo: 'Ontem', itens: [] },
    { id: 'semana', rotulo: 'Últimos 7 dias', itens: [] },
    { id: 'antigas', rotulo: 'Mais antigas', itens: [] },
  ]
  for (const conversa of conversas) {
    const dia = inicioDoDia(new Date(conversa.atualizadoEm))
    if (dia >= hoje) grupos[0].itens.push(conversa)
    else if (dia >= ontem) grupos[1].itens.push(conversa)
    else if (dia >= semana) grupos[2].itens.push(conversa)
    else grupos[3].itens.push(conversa)
  }
  return grupos.filter((g) => g.itens.length > 0)
}

const limpar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()

export const buscarConversas = (conversas, texto) => {
  const busca = limpar(texto)
  return busca ? conversas.filter((c) => limpar(c.titulo).includes(busca)) : conversas
}

export const horaDaMensagem = (iso) => {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return ''
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export const previasPendentes = (metadados) => (metadados?.previas ?? []).filter((p) => p.status === 'PENDENTE')

/** O lote pode ser desfeito se existe, não foi desfeito e o prazo (24 h) não acabou. */
export function podeDesfazer(metadados, agora = new Date()) {
  const lote = metadados?.lote
  if (!lote || lote.desfeito) return false
  return new Date(lote.expiraEm) > agora
}

/** O servidor só desfaz o último lote do usuário; a tela oferece o botão só na mensagem mais recente com lote ativo. */
export function idDoUltimoLoteDesfazivel(mensagens, agora = new Date()) {
  const comLote = mensagens.filter((m) => m.papel === 'assistant' && podeDesfazer(m.metadados, agora))
  if (!comLote.length) return null
  return comLote.reduce((a, b) =>
    new Date(b.metadados.lote.confirmadoEm) > new Date(a.metadados.lote.confirmadoEm) ? b : a
  ).id
}

export const resumoDaAcao = (acao, formatar) => {
  if (!acao) return ''
  if (acao.tipo === 'APORTE') return `Guardar ${formatar(acao.valor)} na meta "${acao.metaNome}"`
  const data = String(acao.dataVencimento ?? '')
    .split('-')
    .reverse()
    .join('/')
  return `Lembrete "${acao.titulo}" para ${data}${acao.valor ? ` (${formatar(acao.valor)})` : ''}`
}

export function validarFoto(arquivo) {
  if (!arquivo) return 'Escolhe uma foto do cupom.'
  if (!TIPOS_FOTO.includes(arquivo.type)) return 'Essa foto não serve. Usa JPG, PNG ou WEBP.'
  if (arquivo.size > MAX_FOTO_BYTES) return 'A foto passa de 5 MB.'
  return null
}
