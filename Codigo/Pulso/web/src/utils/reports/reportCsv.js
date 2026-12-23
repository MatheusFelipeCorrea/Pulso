import { formatDataBR, linhaTransacao } from './reportExportFormat.js'

const BOM = '\uFEFF'
const SEPARADOR = ';'
const CABECALHO = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Recurso', 'Valor', 'Tags']

/** Texto que começa com estes caracteres vira fórmula no Excel (CSV injection). */
const INICIO_DE_FORMULA = /^[=+\-@\t\r]/

function celula(valor) {
  let texto = String(valor ?? '')
  if (INICIO_DE_FORMULA.test(texto)) texto = `'${texto}`
  if (/[";\r\n]/.test(texto)) texto = `"${texto.replaceAll('"', '""')}"`
  return texto
}

/** "1234,50": vírgula decimal, sem separador de milhar (o Excel pt-BR lê como número). */
export function valorCsv(valor) {
  return Number(valor).toFixed(2).replace('.', ',')
}

/** CSV das transações para o Excel pt-BR: UTF-8 com BOM, `;` e vírgula decimal. */
export function gerarCsvTransacoes(transacoes = []) {
  const linhas = transacoes.map((tx) => {
    const l = linhaTransacao(tx)
    return [formatDataBR(l.data), l.descricao, l.tipo, l.categoria, l.recurso, valorCsv(l.valor), l.tags]
      .map(celula)
      .join(SEPARADOR)
  })
  return BOM + [CABECALHO.join(SEPARADOR), ...linhas].join('\r\n') + '\r\n'
}
