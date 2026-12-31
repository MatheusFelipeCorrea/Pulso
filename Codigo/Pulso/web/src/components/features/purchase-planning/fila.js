import { addMonths, format, startOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { escolherCena } from '@/components/illustrations/cenas.js'

const CENA_DA_CATEGORIA = {
  ELETRONICOS: 'monitor',
  CASA_ELETRODOMESTICOS: 'geladeira',
  VESTUARIO: 'vestido',
  VEICULO: 'carro',
  ACESSORIOS: 'relogio',
}

export const desenhoDoItem = (item) => escolherCena(item?.nome) ?? CENA_DA_CATEGORIA[item?.categoria] ?? 'caixa'

/** Quanto ainda falta juntar, já contando a meta ligada ao item. */
export const faltaDoItem = (item) => Math.max(0, Number(item.valorEstimado) - Number(item.meta?.valorAtual ?? 0))

/**
 * Em que mês cada desejo cabe, comprando um depois do outro com a sobra do mês.
 * Sem sobra não há como prever, e `mes` fica nulo.
 */
export function montarFila(itens = [], sobra = 0, hoje = new Date()) {
  let acumulado = 0
  return itens.map((item) => {
    acumulado += faltaDoItem(item)
    const daqui = acumulado <= 0 ? 0 : sobra > 0 ? Math.ceil(acumulado / sobra) : null
    return { item, daqui, mes: daqui === null ? null : startOfMonth(addMonths(hoje, daqui)) }
  })
}

export function falarQuando({ daqui, mes }, hoje = new Date()) {
  if (daqui === null) return 'Sem sobra pra prever'
  if (daqui === 0) return 'Já dá pra comprar'
  const nome = format(mes, 'MMMM', { locale: ptBR })
  return `Cabe em ${nome}${mes.getFullYear() === hoje.getFullYear() || daqui < 12 ? '' : ` de ${mes.getFullYear()}`}`
}
