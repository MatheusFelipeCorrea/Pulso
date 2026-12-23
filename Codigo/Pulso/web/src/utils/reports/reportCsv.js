import { formatDataBR, linhaTransacao } from './reportExportFormat.js'

const BOM = '\uFEFF'
const SEPARADOR = ';'
const CABECALHO = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Recurso', 'Valor', 'Tags']

/**
 * Texto que começa (mesmo após espaços) com estes caracteres vira fórmula no Excel
 * (CSV injection); quebra de linha ou tabulação no início também é neutralizada.
 */
const INICIO_DE_FORMULA = /^[\t\r\n ]*[=+\-@]|^[\t\r\n]/

const entreAspas = (texto) => (/[";\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto)

/** Coluna de texto livre: neutraliza fórmulas e escapa `;`, aspas e quebras de linha. */
function celulaTexto(valor) {
  let texto = String(valor ?? '')
  if (INICIO_DE_FORMULA.test(texto)) texto = `'${texto}`
  return entreAspas(texto)
}

/** Coluna gerada por nós (data, valor): sem prefixo, o valor negativo continua numérico. */
const celulaFixa = (valor) => entreAspas(String(valor ?? ''))

/** "1234,50": vírgula decimal, sem separador de milhar (o Excel pt-BR lê como número). */
export function valorCsv(valor) {
  return Number(valor).toFixed(2).replace('.', ',')
}

/** CSV das transações para o Excel pt-BR: UTF-8 com BOM, `;` e vírgula decimal. */
export function gerarCsvTransacoes(transacoes = []) {
  const linhas = transacoes.map((tx) => {
    const l = linhaTransacao(tx)
    return [
      celulaFixa(formatDataBR(l.data)),
      celulaTexto(l.descricao),
      celulaTexto(l.tipo),
      celulaTexto(l.categoria),
      celulaTexto(l.recurso),
      celulaFixa(valorCsv(l.valor)),
      celulaTexto(l.tags),
    ].join(SEPARADOR)
  })
  return BOM + [CABECALHO.join(SEPARADOR), ...linhas].join('\r\n') + '\r\n'
}
