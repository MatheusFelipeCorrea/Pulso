import { describe, expect, it, vi } from 'vitest'
import ExcelJS from 'exceljs'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import {
  SEM_MOVIMENTO,
  formatDataBR,
  nomeArquivo,
  rotuloRecurso,
  sufixoArquivo,
} from '@/utils/reports/reportExportFormat.js'
import { gerarCsvTransacoes, valorCsv } from '@/utils/reports/reportCsv.js'
import { escalaY, svgEvolucaoSaldo, svgParaPng, svgReceitasDespesas } from '@/utils/reports/reportChartImages.js'
import { formatEixoMoeda } from '@/utils/reportUtils.js'
import { finalizarPacoteXlsx, refColuna } from '@/utils/reports/xlsxNativeCharts.js'
import JSZip from 'jszip'
import { gerarBufferRelatorio, graficosNativos, montarWorkbookRelatorio } from '@/utils/reports/reportXlsxWorkbook.js'
import { ReportPdfDocument } from '@/utils/reports/reportPdfDocument.jsx'
import { partirPalavraLonga, pdfTexto } from '@/utils/reports/pdfTexto.js'

const PNG_1PX =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

const transacao = (extra = {}) => ({
  id: 't1',
  data: '2026-12-05',
  descricao: 'Mercado',
  tipo: 'DESPESA',
  valor: '1234.50',
  recurso: 'DINHEIRO',
  recursoDestino: null,
  categoria: { id: 'c1', nome: 'Alimentação', cor: '#f00', icone: 'Tag' },
  tags: ['casa', 'mensal'],
  ...extra,
})

const resumo = (extra = {}) => ({
  periodo: {
    tipo: 'mes',
    inicio: '2026-12-01',
    fim: '2026-12-31',
    rotulo: 'Dezembro 2026',
    meses: ['2026-12'],
    anterior: {
      inicio: '2026-11-01',
      fim: '2026-11-30',
      rotulo: 'Novembro 2026',
    },
  },
  comparativo: {
    receitas: { atual: '5000.00', anterior: '4000.00', variacaoPercentual: 25 },
    despesas: {
      atual: '3200.00',
      anterior: '3000.00',
      variacaoPercentual: 6.67,
    },
    saldo: {
      atual: '1800.00',
      anterior: '1000.00',
      variacaoValor: '800.00',
      variacaoPercentual: 80,
    },
  },
  serieMensal: [
    {
      mes: '2026-11',
      receitas: '4000.00',
      despesas: '3000.00',
      saldo: '1000.00',
      saldoAcumulado: '1000.00',
    },
    {
      mes: '2026-12',
      receitas: '5000.00',
      despesas: '3200.00',
      saldo: '1800.00',
      saldoAcumulado: '2800.00',
    },
  ],
  gastosPorRecurso: [
    { recurso: 'DINHEIRO', valor: '3000.00', percentual: 93.75 },
    { recurso: 'VA', valor: '200.00', percentual: 6.25 },
    { recurso: 'VR', valor: '0.00', percentual: 0 },
  ],
  maioresGastos: [
    {
      id: 'g1',
      descricao: 'Aluguel',
      valor: '2000.00',
      data: '2026-12-02',
      recurso: 'DINHEIRO',
      categoria: { nome: 'Moradia' },
    },
  ],
  metricas: {
    mediaDiaria: '103.23',
    diaMaisCaro: { data: '2026-12-02', total: '2000.00' },
    categoriaQueMaisCresceu: null,
  },
  categoriasDisponiveis: [{ id: 'c1', nome: 'Moradia', total: '4000.00' }],
  ...extra,
})

const resumoVazio = () =>
  resumo({
    comparativo: {
      receitas: { atual: '0.00', anterior: '0.00', variacaoPercentual: null },
      despesas: { atual: '0.00', anterior: '0.00', variacaoPercentual: null },
      saldo: {
        atual: '0.00',
        anterior: '0.00',
        variacaoValor: '0.00',
        variacaoPercentual: null,
      },
    },
    serieMensal: [
      {
        mes: '2026-12',
        receitas: '0.00',
        despesas: '0.00',
        saldo: '0.00',
        saldoAcumulado: '0.00',
      },
    ],
    gastosPorRecurso: [{ recurso: 'DINHEIRO', valor: '0.00', percentual: 0 }],
    maioresGastos: [],
    metricas: {
      mediaDiaria: '0.00',
      diaMaisCaro: null,
      categoriaQueMaisCresceu: null,
    },
    categoriasDisponiveis: [],
  })

describe('nome do arquivo exportado', () => {
  it('usa o mês, o intervalo ou o ano do filtro', () => {
    expect(sufixoArquivo({ periodo: 'mes', mes: '2026-12', ano: '2026' })).toBe('2026-12')
    expect(sufixoArquivo({ periodo: '6m', mes: '2026-12', ano: '2026' })).toBe('2026-07_a_2026-12')
    expect(sufixoArquivo({ periodo: '3m', mes: '2027-01', ano: '2027' })).toBe('2026-11_a_2027-01')
    expect(sufixoArquivo({ periodo: 'ano', mes: '2026-12', ano: '2025' })).toBe('2025')
  })

  it('monta prefixo, sufixo e extensão', () => {
    expect(nomeArquivo('pulso-relatorio', { periodo: 'mes', mes: '2026-12' }, 'pdf')).toBe(
      'pulso-relatorio-2026-12.pdf'
    )
    expect(nomeArquivo('pulso-transacoes', { periodo: '12m', mes: '2026-12' }, 'csv')).toBe(
      'pulso-transacoes-2026-01_a_2026-12.csv'
    )
  })
})

describe('formatação para exportação', () => {
  it('formata datas e recursos de transferência', () => {
    expect(formatDataBR('2026-12-05')).toBe('05/12/2026')
    expect(rotuloRecurso('VA')).toBe('Vale-Alimentação')
    expect(rotuloRecurso('DINHEIRO', 'POUPANCA')).toBe('Dinheiro → Poupança')
  })

  it('valor do CSV usa vírgula decimal sem separador de milhar', () => {
    expect(valorCsv('1234.5')).toBe('1234,50')
    expect(valorCsv(0)).toBe('0,00')
  })
})

describe('gerarCsvTransacoes', () => {
  it('gera UTF-8 com BOM, `;` e cabeçalho em pt-BR', () => {
    const csv = gerarCsvTransacoes([transacao()])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    const [cabecalho, linha] = csv.slice(1).split('\r\n')
    expect(cabecalho).toBe('Data;Descrição;Tipo;Categoria;Recurso;Valor;Tags')
    expect(linha).toBe('05/12/2026;Mercado;Despesa;Alimentação;Dinheiro;1234,50;casa, mensal')
  })

  it('escapa `;` e aspas e neutraliza fórmulas', () => {
    const csv = gerarCsvTransacoes([
      transacao({ descricao: 'Pão; leite "integral"' }),
      transacao({ descricao: '=HYPERLINK("x")', categoria: null, tags: [] }),
    ])
    const [, primeira, segunda] = csv.slice(1).split('\r\n')
    expect(primeira).toContain('"Pão; leite ""integral"""')
    expect(segunda.startsWith(`05/12/2026;"'=HYPERLINK(""x"")";Despesa;;Dinheiro;`)).toBe(true)
  })

  it('neutraliza fórmulas após espaço ou quebra de linha, sem prefixar valor negativo', () => {
    const csv = gerarCsvTransacoes([
      transacao({ descricao: '\n=1+1' }),
      transacao({ descricao: '  =2+2', valor: '-25.50' }),
    ])
    const [, primeira, segunda] = csv.slice(1).split('\r\n')
    expect(primeira).toContain(`"'\n=1+1"`)
    expect(segunda).toContain(";'  =2+2;")
    expect(segunda).toContain(';-25,50;')
  })

  it('transferência mostra origem → destino', () => {
    const csv = gerarCsvTransacoes([
      transacao({
        tipo: 'TRANSFERENCIA',
        recursoDestino: 'POUPANCA',
        categoria: null,
      }),
    ])
    expect(csv).toContain(';Transferência;;Dinheiro → Poupança;')
  })
})

describe('imagens dos gráficos', () => {
  it('escala do eixo Y é redonda e inclui o zero', () => {
    expect(escalaY([0, 3200, 5000])).toEqual({
      min: 0,
      max: 6000,
      ticks: [0, 2000, 4000, 6000],
    })
    const negativa = escalaY([-450, 1800])
    expect(negativa.min).toBeLessThan(0)
    expect(negativa.ticks).toContain(0)
  })

  it('valores pequenos não repetem rótulos no eixo Y (passo mínimo de R$ 1)', () => {
    const { ticks } = escalaY([0, 2])
    expect(ticks).toEqual([0, 1, 2])
    expect(new Set(ticks.map(formatEixoMoeda)).size).toBe(ticks.length)
  })

  it('svgParaPng rejeita (em vez de travar) quando o canvas 2D não está disponível', async () => {
    class ImagemFalsa {
      set src(_) {
        setTimeout(() => this.onload?.(), 0)
      }
    }
    vi.stubGlobal('Image', ImagemFalsa)
    const contexto = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    try {
      await expect(svgParaPng('<svg xmlns="http://www.w3.org/2000/svg"/>')).rejects.toThrow('Canvas 2D indisponível')
    } finally {
      contexto.mockRestore()
      vi.unstubAllGlobals()
    }
  })

  it('barras de receitas e despesas esmaecem fora do destaque', () => {
    const svg = svgReceitasDespesas(resumo().serieMensal, {
      mesesDestaque: ['2026-12'],
    })
    expect(svg.match(/<rect x=/g)).toHaveLength(2 + 4)
    expect(svg).toContain('fill-opacity="0.35"')
    expect(svg).toContain('>Receitas<')
    expect(svg).toContain('>Nov<')
  })

  it('saldo negativo vira ponto vermelho', () => {
    const svg = svgEvolucaoSaldo([
      { mes: '2026-11', saldo: '-300.00' },
      { mes: '2026-12', saldo: '500.00' },
    ])
    expect(svg).toContain('fill="#DC2626"')
    expect(svg).toContain('<polyline')
  })
})

describe('montarWorkbookRelatorio', () => {
  it('cria as 7 abas com cabeçalho congelado, autofiltro e formatos', async () => {
    const wb = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumo(),
      transacoes: [transacao()],
      usuario: 'Matheus',
      geradoEm: new Date(2026, 11, 23, 10, 5),
    })
    expect(wb.worksheets.map((ws) => ws.name)).toEqual([
      'Resumo',
      'Transações',
      'Receitas x Despesas',
      'Gastos por recurso',
      'Evolução do saldo',
      'Maiores gastos',
      'Categorias',
    ])

    const tx = wb.getWorksheet('Transações')
    expect(tx.views[0]).toMatchObject({ state: 'frozen', ySplit: 1 })
    expect(tx.autoFilter).toBeTruthy()
    expect(tx.getRow(1).getCell(1).font.color.argb).toBe('FFFFFFFF')
    expect(tx.getCell('A2').value).toEqual(new Date(Date.UTC(2026, 11, 5)))
    expect(tx.getCell('A2').numFmt).toBe('dd/mm/yyyy')
    expect(tx.getCell('F2').value).toBe(1234.5)
    expect(tx.getCell('F2').numFmt).toContain('"R$" #,##0.00')

    expect(wb.getWorksheet('Gastos por recurso').rowCount).toBe(3)
    expect(wb.getWorksheet('Gastos por recurso').getCell('C2').value).toBeCloseTo(0.9375)
    expect(wb.getWorksheet('Resumo').getImages()).toHaveLength(0)
    expect(graficosNativos(wb).map((g) => g.nome)).toEqual(['Receitas x despesas', 'Evolução do saldo acumulado'])

    const comLogo = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumo(),
      transacoes: [],
      logo: PNG_1PX,
    })
    expect(comLogo.getWorksheet('Resumo').getImages()).toHaveLength(1)
    expect(tx.getCell('A3').fill).toBeUndefined()
    expect(tx.getCell('A2').border.bottom).toBeTruthy()

    const buffer = await wb.xlsx.writeBuffer()
    const lido = new ExcelJS.Workbook()
    await lido.xlsx.load(buffer)
    expect(lido.getWorksheet('Receitas x Despesas').getCell('A3').value).toBe('Dez/2026')
  })

  it('resumo tem cabeçalho delimitado, cartões espaçados e tabelas com bordas', () => {
    const ws = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumo(),
      transacoes: [],
      usuario: 'Matheus',
    }).getWorksheet('Resumo')

    expect(ws.getCell('B2').value).toBe('Pulso')
    expect(ws.getCell('E2').value).toBe('Relatório financeiro')
    expect(ws.getCell('E3').value).toBe('Dezembro 2026')
    expect(ws.getCell('E4').value).toContain('Matheus')
    expect(ws.getCell('B4').border.bottom.style).toBe('medium')

    expect(ws.getCell('B6').value).toBe('Resumo do período')
    expect(ws.getCell('F6').value).toBe('Comparado com Novembro 2026')
    expect([ws.getCell('B8').value, ws.getCell('E8').value, ws.getCell('H8').value]).toEqual([
      'Receitas',
      'Despesas',
      'Saldo do período',
    ])
    expect(ws.getCell('D8').border).toBeUndefined()
    expect(ws.getCell('G8').border).toBeUndefined()
    expect(ws.getCell('B9').value).toBe(5000)
    expect(ws.getCell('F8').border.top.style).toBe('medium')
    expect(ws.getCell('F8').border.right).toBeTruthy()
    expect(ws.getCell('E8').border.left).toBeTruthy()

    expect(ws.getCell('B14').value).toBe('Indicador')
    expect(ws.getCell('B15').value).toBe('Média diária de gastos')
    expect(ws.getCell('F15').value).toBe(103.23)
    expect(ws.getCell('B21').value).toBe('Recurso')
    expect(ws.getCell('B24').value).toBe('Total de despesas')
    expect(ws.getCell('F24').value).toBe(3200)
  })

  it('injeta gráficos nativos ligados às abas de dados, ao lado da logo', async () => {
    const wb = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumo(),
      transacoes: [],
      logo: PNG_1PX,
    })
    const zip = await JSZip.loadAsync(await gerarBufferRelatorio(wb))
    const drawingXml = await zip.file('xl/drawings/drawing1.xml').async('string')

    expect(Object.values(zip.files).filter((f) => f.dir)).toEqual([])
    expect(drawingXml).not.toContain('00000000-0008-0000-0000-000002000000')
    expect(drawingXml).not.toMatch(/<xdr:oneCellAnchor\s+editAs=/)
    expect(drawingXml.match(/<xdr:pic>/g)).toHaveLength(1)
    expect(drawingXml.match(/<xdr:graphicFrame /g)).toHaveLength(2)
    expect([...drawingXml.matchAll(/<xdr:cNvPr id="(\d+)"/g)].map((m) => Number(m[1]))).toEqual([2, 3, 4])

    const rels = await zip.file('xl/drawings/_rels/drawing1.xml.rels').async('string')
    expect(rels).toContain('Target="../charts/chart1.xml"')
    expect(rels).toContain('Target="../charts/chart2.xml"')
    const tipos = await zip.file('[Content_Types].xml').async('string')
    expect(tipos).toContain(
      'PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"'
    )

    const fluxo = await zip.file('xl/charts/chart1.xml').async('string')
    expect(fluxo).toContain('<c:barChart>')
    expect(fluxo).toContain("<c:f>'Receitas x Despesas'!$B$2:$B$3</c:f>")
    expect(fluxo).toContain("<c:f>'Receitas x Despesas'!$A$2:$A$3</c:f>")
    expect(fluxo).toContain('<c:v>Dez/2026</c:v>')
    expect(fluxo).toMatch(/<c:dPt><c:idx val="0"\/>.*<a:alpha val="35000"\/>/)

    const saldo = await zip.file('xl/charts/chart2.xml').async('string')
    expect(saldo).toContain('<c:lineChart>')
    expect(saldo).toContain("<c:f>'Evolução do saldo'!$C$2:$C$3</c:f>")
    expect(saldo).toContain('<c:v>2800</c:v>')
  })

  it('cria o desenho da aba quando não há logo', async () => {
    const wb = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumo(),
      transacoes: [],
    })
    const zip = await JSZip.loadAsync(await gerarBufferRelatorio(wb))
    const sheetRels = await zip.file('xl/worksheets/_rels/sheet1.xml.rels').async('string')
    expect(sheetRels).toContain('Target="../drawings/drawing1.xml"')
    expect(await zip.file('xl/worksheets/sheet1.xml').async('string')).toMatch(/<drawing r:id="rId\d+"\/>/)
    expect((await zip.file('xl/drawings/drawing1.xml').async('string')).match(/<xdr:graphicFrame /g)).toHaveLength(2)

    const lido = new ExcelJS.Workbook()
    await lido.xlsx.load(await gerarBufferRelatorio(wb))
    expect(lido.getWorksheet('Resumo').getCell('B2').value).toBe('Pulso')
  })

  it('injeta o gráfico mesmo em aba com apóstrofo, com cor curta e valor inválido', async () => {
    const nomeAba = "Caixa d'água"
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet(nomeAba)
    ws.addRow(['Mês', 'Valor'])
    ws.addRow(['Dez/2026', 10])
    const final = await finalizarPacoteXlsx(await wb.xlsx.writeBuffer(), [
      {
        aba: nomeAba,
        nome: 'Teste',
        ancora: { col: 3, row: 1, colOffPx: 0, rowOffPx: 0 },
        tamanho: { largura: 400, altura: 200 },
        tipo: 'colunas',
        categorias: { ref: refColuna(nomeAba, 'A', 2, 2), valores: ['Dez/2026'] },
        series: [
          {
            nome: 'Valor',
            refNome: refColuna(nomeAba, 'B', 1, 1),
            ref: refColuna(nomeAba, 'B', 2, 2),
            valores: [NaN],
            cor: '#f00',
          },
        ],
        formatoValores: '0',
        formatoEixo: '0',
      },
    ])
    const zip = await JSZip.loadAsync(final)
    const grafico = await zip.file('xl/charts/chart1.xml').async('string')
    expect(grafico).toContain("'Caixa d''água'!$B$2")
    expect(grafico).toContain('val="FF0000"')
    expect(grafico).not.toContain('NaN')
    expect(await zip.file('xl/drawings/drawing1.xml').async('string')).toContain('<xdr:graphicFrame ')

    const lido = new ExcelJS.Workbook()
    await lido.xlsx.load(final)
    expect(lido.getWorksheet(nomeAba).getCell('B2').value).toBe(10)
  })

  it('período sem movimento não cria gráficos no Resumo', async () => {
    const wb = montarWorkbookRelatorio(ExcelJS, { resumo: resumoVazio(), transacoes: [] })
    expect(graficosNativos(wb)).toEqual([])
    const zip = await JSZip.loadAsync(await gerarBufferRelatorio(wb))
    expect(zip.file('xl/charts/chart1.xml')).toBeNull()
  })

  it('período vazio deixa a mensagem nas abas', () => {
    const wb = montarWorkbookRelatorio(ExcelJS, {
      resumo: resumoVazio(),
      transacoes: [],
    })
    expect(wb.getWorksheet('Transações').getCell('A2').value).toBe(SEM_MOVIMENTO)
    expect(wb.getWorksheet('Maiores gastos').getCell('A2').value).toBe(SEM_MOVIMENTO)
    expect(wb.getWorksheet('Transações').autoFilter).toBeFalsy()
  })
})

describe('pdfTexto', () => {
  it('troca o que tem equivalente ASCII e descarta o que a Helvetica não desenha', () => {
    expect(pdfTexto('Pizza 🍕 → Poupança − R$ 5')).toBe('Pizza  -> Poupança - R$ 5')
    expect(pdfTexto('Ação – “ok” €10')).toBe('Ação – “ok” €10')
    expect(pdfTexto(null)).toBe('')
  })

  it('parte só palavras sem espaço longas demais para a coluna', () => {
    expect(partirPalavraLonga('Supermercado')).toEqual(['Supermercado'])
    expect(partirPalavraLonga('https://exemplo.com/compra/123')).toEqual([
      'https://exem',
      'plo.com/comp',
      'ra/123',
    ])
    expect(partirPalavraLonga('a'.repeat(30)).join('')).toBe('a'.repeat(30))
  })
})

describe('ReportPdfDocument', () => {
  it('renderiza um PDF válido com e sem movimentações', async () => {
    const cheio = await renderToBuffer(
      createElement(ReportPdfDocument, {
        resumo: resumo(),
        usuario: 'Matheus',
        graficos: { fluxo: PNG_1PX },
        logo: PNG_1PX,
      })
    )
    expect(cheio.subarray(0, 5).toString()).toBe('%PDF-')

    const vazio = await renderToBuffer(
      createElement(ReportPdfDocument, {
        resumo: resumoVazio(),
        graficos: null,
      })
    )
    expect(vazio.subarray(0, 5).toString()).toBe('%PDF-')

    const base = resumo()
    const comPalavraLonga = await renderToBuffer(
      createElement(ReportPdfDocument, {
        resumo: {
          ...base,
          maioresGastos: base.maioresGastos.map((g) => ({ ...g, descricao: 'x'.repeat(120) })),
        },
        graficos: null,
      })
    )
    expect(comPalavraLonga.subarray(0, 5).toString()).toBe('%PDF-')
  }, 30000)
})
