/** "Ocultar valores": preferência do aparelho, lida por todos os formatadores de dinheiro. */
const CHAVE = 'pulso:ocultar-valores'
const ouvintes = new Set()

const ler = () => {
  try {
    return window.localStorage.getItem(CHAVE) === 'true'
  } catch {
    return false
  }
}

let ocultos = ler()

export const valoresOcultos = () => ocultos

export function definirValoresOcultos(proximo) {
  ocultos = Boolean(proximo)
  try {
    window.localStorage.setItem(CHAVE, String(ocultos))
  } catch {
    /* sem armazenamento: vale até recarregar */
  }
  ouvintes.forEach((ouvinte) => ouvinte())
}

export function assinarValoresOcultos(ouvinte) {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

/** Para frases prontas da API que trazem dinheiro no meio. */
export const mascararFrase = (texto) =>
  ocultos && typeof texto === 'string' ? texto.replace(/R\$\s?-?[\d.,]*\d/g, 'R$ ••••') : texto

/** Para textos de dinheiro formatados fora do formatCurrency. */
export const mascararValor = (texto, simbolo = 'R$') => (ocultos ? `${simbolo} ••••` : texto)
