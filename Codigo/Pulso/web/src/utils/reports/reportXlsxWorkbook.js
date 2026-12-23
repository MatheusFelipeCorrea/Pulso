import { RECURSO_RELATORIO } from '@/utils/reportUtils.js'
import { CORES_EXPORTACAO } from './reportChartImages.js'
import {
  SEM_MOVIMENTO,
  formatDataBR,
  formatDataHoraGeracao,
  formatMesLongo,
  linhaTransacao,
} from './reportExportFormat.js'

const FORMATO_MOEDA = '"R$" #,##0.00;[Red]-"R$" #,##0.00'
const FORMATO_DATA = 'dd/mm/yyyy'
const FORMATO_PERCENTUAL = '0.0%'
const ROXO = 'FF7C3AED'

const argb = (hex) => `FF${hex.replace('#', '').toUpperCase()}`
const numero = (v) => (v == null ? null : Number(v))
const fracao = (percentual) => (percentual == null ? null : Number(percentual) / 100)

/** Data civil sem deslocamento de fuso: o ExcelJS serializa em UTC. */
const dataExcel = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d))
}

function estilizarCabecalho(row) {
  row.height = 22
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ROXO } }
    cell.alignment = { vertical: 'middle' }
  })
}

/**
 * Aba de tabela: cabeçalho roxo congelado, autofiltro e formatos por coluna.
 * `colunas`: [{ header, key, width, formato }].
 */
function abaTabela(workbook, nome, colunas, linhas) {
  const sheet = workbook.addWorksheet(nome, { views: [{ state: 'frozen', ySplit: 1 }] })
  sheet.columns = colunas.map(({ header, key, width }) => ({ header, key, width }))
  estilizarCabecalho(sheet.getRow(1))

  if (!linhas.length) {
    sheet.addRow({ [colunas[0].key]: SEM_MOVIMENTO })
    return sheet
  }

  linhas.forEach((linha) => sheet.addRow(linha))
  colunas.forEach(({ key, formato }) => {
    if (formato) sheet.getColumn(key).numFmt = formato
  })
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: colunas.length } }
  return sheet
}

function adicionarImagem(workbook, sheet, dataUrl, linha) {
  if (!dataUrl) return linha
  const id = workbook.addImage({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), extension: 'png' })
  sheet.addImage(id, { tl: { col: 0, row: linha }, ext: { width: 640, height: 252 } })
  return linha + 14
}

function abaResumo(workbook, { resumo, usuario, graficos, geradoEm }) {
  const sheet = workbook.addWorksheet('Resumo', { views: [{ showGridLines: false }] })
  sheet.columns = [{ width: 30 }, { width: 20 }, { width: 20 }, { width: 16 }]

  const titulo = sheet.addRow(['Pulso · Relatório financeiro'])
  titulo.font = { bold: true, size: 16, color: { argb: ROXO } }
  sheet.addRow(['Período', resumo.periodo?.rotulo ?? ''])
  if (usuario) sheet.addRow(['Usuário', usuario])
  sheet.addRow(['Gerado em', formatDataHoraGeracao(geradoEm)])
  sheet.addRow([])

  const cab = sheet.addRow(['Comparativo', 'Período atual', resumo.periodo?.anterior?.rotulo ?? 'Período anterior', 'Variação'])
  estilizarCabecalho(cab)
  const { receitas, despesas, saldo } = resumo.comparativo ?? {}
  ;[
    ['Receitas', receitas],
    ['Despesas', despesas],
    ['Saldo', saldo],
  ].forEach(([rotulo, item]) => {
    const row = sheet.addRow([rotulo, numero(item?.atual), numero(item?.anterior), fracao(item?.variacaoPercentual)])
    row.getCell(2).numFmt = FORMATO_MOEDA
    row.getCell(3).numFmt = FORMATO_MOEDA
    row.getCell(4).numFmt = FORMATO_PERCENTUAL
    if (item?.variacaoPercentual == null) row.getCell(4).value = '—'
  })
  sheet.addRow([])

  const cabMetricas = sheet.addRow(['Métricas', 'Valor', 'Detalhe'])
  estilizarCabecalho(cabMetricas)
  const { mediaDiaria, diaMaisCaro, categoriaQueMaisCresceu } = resumo.metricas ?? {}
  const linhasMetricas = [
    ['Média diária de gastos', numero(mediaDiaria), ''],
    ['Dia mais caro', diaMaisCaro ? numero(diaMaisCaro.total) : null, diaMaisCaro ? formatDataBR(diaMaisCaro.data) : '—'],
    [
      'Categoria que mais cresceu',
      categoriaQueMaisCresceu ? numero(categoriaQueMaisCresceu.variacaoValor) : null,
      categoriaQueMaisCresceu?.categoria?.nome ?? '—',
    ],
  ]
  linhasMetricas.forEach((valores) => {
    const row = sheet.addRow(valores)
    row.getCell(2).numFmt = FORMATO_MOEDA
    if (valores[1] == null) row.getCell(2).value = '—'
  })
  sheet.addRow([])

  let linha = sheet.rowCount + 1
  if (graficos?.fluxo) {
    sheet.getCell(`A${linha}`).value = 'Receitas x despesas'
    sheet.getCell(`A${linha}`).font = { bold: true }
    linha = adicionarImagem(workbook, sheet, graficos.fluxo, linha) + 1
  }
  if (graficos?.saldoAcumulado) {
    sheet.getCell(`A${linha}`).value = 'Evolução do saldo acumulado'
    sheet.getCell(`A${linha}`).font = { bold: true }
    adicionarImagem(workbook, sheet, graficos.saldoAcumulado, linha)
  }
}

/**
 * Monta a planilha do relatório (TASK-250). Recebe o construtor do ExcelJS por
 * injeção para a lib pesada só ser carregada no clique.
 */
export function montarWorkbookRelatorio(ExcelJS, { resumo, transacoes = [], usuario, graficos, geradoEm = new Date() }) {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Pulso'
  workbook.created = geradoEm

  abaResumo(workbook, { resumo, usuario, graficos, geradoEm })

  const abaTransacoes = abaTabela(
    workbook,
    'Transações',
    [
      { header: 'Data', key: 'data', width: 12, formato: FORMATO_DATA },
      { header: 'Descrição', key: 'descricao', width: 36 },
      { header: 'Tipo', key: 'tipo', width: 14 },
      { header: 'Categoria', key: 'categoria', width: 20 },
      { header: 'Recurso', key: 'recurso', width: 24 },
      { header: 'Valor', key: 'valor', width: 16, formato: FORMATO_MOEDA },
      { header: 'Tags', key: 'tags', width: 24 },
    ],
    transacoes.map((tx) => {
      const l = linhaTransacao(tx)
      return { ...l, data: dataExcel(l.data) }
    })
  )
  if (transacoes.length) {
    transacoes.forEach((tx, i) => {
      const cor = tx.tipo === 'RECEITA' ? CORES_EXPORTACAO.receita : tx.tipo === 'DESPESA' ? CORES_EXPORTACAO.despesa : null
      if (cor) abaTransacoes.getCell(i + 2, 6).font = { color: { argb: argb(cor) } }
    })
  }

  const serie = resumo.serieMensal ?? []
  abaTabela(
    workbook,
    'Receitas x Despesas',
    [
      { header: 'Mês', key: 'mes', width: 12 },
      { header: 'Receitas', key: 'receitas', width: 16, formato: FORMATO_MOEDA },
      { header: 'Despesas', key: 'despesas', width: 16, formato: FORMATO_MOEDA },
      { header: 'Saldo', key: 'saldo', width: 16, formato: FORMATO_MOEDA },
    ],
    serie.map((s) => ({ mes: formatMesLongo(s.mes), receitas: numero(s.receitas), despesas: numero(s.despesas), saldo: numero(s.saldo) }))
  )

  const recursos = (resumo.gastosPorRecurso ?? []).filter((r) => Number(r.valor) > 0)
  abaTabela(
    workbook,
    'Gastos por recurso',
    [
      { header: 'Recurso', key: 'recurso', width: 22 },
      { header: 'Valor', key: 'valor', width: 16, formato: FORMATO_MOEDA },
      { header: '% das despesas', key: 'percentual', width: 16, formato: FORMATO_PERCENTUAL },
    ],
    recursos.map((r) => ({
      recurso: RECURSO_RELATORIO[r.recurso]?.label ?? r.recurso,
      valor: numero(r.valor),
      percentual: fracao(r.percentual),
    }))
  )

  abaTabela(
    workbook,
    'Evolução do saldo',
    [
      { header: 'Mês', key: 'mes', width: 12 },
      { header: 'Saldo do mês', key: 'saldo', width: 18, formato: FORMATO_MOEDA },
      { header: 'Saldo acumulado', key: 'saldoAcumulado', width: 18, formato: FORMATO_MOEDA },
    ],
    serie.map((s) => ({ mes: formatMesLongo(s.mes), saldo: numero(s.saldo), saldoAcumulado: numero(s.saldoAcumulado) }))
  )

  abaTabela(
    workbook,
    'Maiores gastos',
    [
      { header: '#', key: 'posicao', width: 5 },
      { header: 'Descrição', key: 'descricao', width: 34 },
      { header: 'Categoria', key: 'categoria', width: 20 },
      { header: 'Recurso', key: 'recurso', width: 20 },
      { header: 'Data', key: 'data', width: 12, formato: FORMATO_DATA },
      { header: 'Valor', key: 'valor', width: 16, formato: FORMATO_MOEDA },
    ],
    (resumo.maioresGastos ?? []).map((g, i) => ({
      posicao: i + 1,
      descricao: g.descricao ?? '',
      categoria: g.categoria?.nome ?? 'Sem categoria',
      recurso: RECURSO_RELATORIO[g.recurso]?.label ?? g.recurso,
      data: dataExcel(g.data),
      valor: numero(g.valor),
    }))
  )

  abaTabela(
    workbook,
    'Categorias',
    [
      { header: 'Categoria', key: 'nome', width: 26 },
      { header: 'Gasto nos meses do gráfico', key: 'total', width: 26, formato: FORMATO_MOEDA },
    ],
    (resumo.categoriasDisponiveis ?? []).map((c) => ({ nome: c.nome, total: numero(c.total) }))
  )

  return workbook
}
