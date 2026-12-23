import JSZip from 'jszip'

/**
 * Pós-processa o `.xlsx` gerado pelo ExcelJS (que não suporta gráficos):
 * corrige bugs dos desenhos de imagem e injeta gráficos nativos do Excel
 * (`xl/charts/chartN.xml`) cujas séries apontam para as abas de dados.
 */

export const EMU_POR_PX = 9525

const NS_REL_DOC = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const NS_REL_PKG = 'http://schemas.openxmlformats.org/package/2006/relationships'
const REL_DRAWING = `${NS_REL_DOC}/drawing`
const REL_CHART = `${NS_REL_DOC}/chart`
const CT_DRAWING = 'application/vnd.openxmlformats-officedocument.drawing+xml'
const CT_CHART = 'application/vnd.openxmlformats-officedocument.drawingml.chart+xml'

const escaparXml = (texto) =>
  String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Cor em 6 dígitos hexadecimais (o schema exige `ST_HexColorRGB`); expande `#f00` para `FF0000`. */
const hex = (cor) => {
  const limpa = cor.replace('#', '').toUpperCase()
  return limpa.length === 3 ? [...limpa].map((c) => c + c).join('') : limpa.slice(-6)
}

/** Desfaz o escape XML de um valor de atributo (o ExcelJS grava `'` como `&apos;`). */
const desescaparXml = (texto) =>
  texto
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/** Referência absoluta a um intervalo de uma coluna: `'Aba'!$B$2:$B$7`. */
export function refColuna(aba, coluna, linhaIni, linhaFim) {
  const nome = `'${aba.replace(/'/g, "''")}'`
  return linhaIni === linhaFim
    ? `${nome}!$${coluna}$${linhaIni}`
    : `${nome}!$${coluna}$${linhaIni}:$${coluna}$${linhaFim}`
}

/* ---------- XML do gráfico (DrawingML chart; a ordem dos elementos segue o schema) ---------- */

const preenchimento = (cor, alfa) =>
  `<a:solidFill><a:srgbClr val="${hex(cor)}">${alfa != null ? `<a:alpha val="${Math.round(alfa * 100000)}"/>` : ''}</a:srgbClr></a:solidFill>`

const textoEixo = (tamanho = 900, cor = '#71717A') =>
  `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${tamanho}">${preenchimento(cor)}</a:defRPr></a:pPr><a:endParaRPr lang="pt-BR"/></a:p></c:txPr>`

const strRef = (formula, valores) =>
  `<c:strRef><c:f>${escaparXml(formula)}</c:f><c:strCache><c:ptCount val="${valores.length}"/>${valores
    .map((v, i) => `<c:pt idx="${i}"><c:v>${escaparXml(v)}</c:v></c:pt>`)
    .join('')}</c:strCache></c:strRef>`

const numRef = (formula, valores, formato) =>
  `<c:numRef><c:f>${escaparXml(formula)}</c:f><c:numCache><c:formatCode>${escaparXml(formato)}</c:formatCode><c:ptCount val="${valores.length}"/>${valores
    .map((v, i) => (v == null || !Number.isFinite(Number(v)) ? '' : `<c:pt idx="${i}"><c:v>${Number(v)}</c:v></c:pt>`))
    .join('')}</c:numCache></c:numRef>`

const cabecalhoSerie = (serie, i) =>
  `<c:idx val="${i}"/><c:order val="${i}"/><c:tx>${strRef(serie.refNome, [serie.nome])}</c:tx>`

const dadosSerie = (grafico, serie) =>
  `<c:cat>${strRef(grafico.categorias.ref, grafico.categorias.valores)}</c:cat><c:val>${numRef(
    serie.ref,
    serie.valores,
    grafico.formatoValores
  )}</c:val>`

function serieColunas(grafico, serie, i) {
  const esmaecidos = (serie.esmaecer ?? [])
    .map(
      (idx) =>
        `<c:dPt><c:idx val="${idx}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>${preenchimento(serie.cor, 0.35)}</c:spPr></c:dPt>`
    )
    .join('')
  return `<c:ser>${cabecalhoSerie(serie, i)}<c:spPr>${preenchimento(serie.cor)}</c:spPr><c:invertIfNegative val="0"/>${esmaecidos}${dadosSerie(grafico, serie)}</c:ser>`
}

const marcador = (cor, tamanho = 6) =>
  `<c:marker><c:symbol val="circle"/><c:size val="${tamanho}"/><c:spPr>${preenchimento(cor)}<a:ln w="12700">${preenchimento('#FFFFFF')}</a:ln></c:spPr></c:marker>`

function serieLinha(grafico, serie, i) {
  const destacados = (serie.pontosDestacados ?? [])
    .map(({ idx, cor }) => `<c:dPt><c:idx val="${idx}"/>${marcador(cor, 7)}<c:bubble3D val="0"/></c:dPt>`)
    .join('')
  return `<c:ser>${cabecalhoSerie(serie, i)}<c:spPr><a:ln w="28575" cap="rnd">${preenchimento(serie.cor)}<a:round/></a:ln></c:spPr>${marcador(serie.cor)}${destacados}${dadosSerie(grafico, serie)}<c:smooth val="0"/></c:ser>`
}

const EIXO_CAT = 50010
const EIXO_VAL = 50020

function eixos(grafico) {
  const linhaEixo = `<c:spPr><a:ln w="9525">${preenchimento('#D4D4D8')}</a:ln></c:spPr>`
  const grade = `<c:majorGridlines><c:spPr><a:ln w="6350">${preenchimento('#E4E4E7')}<a:prstDash val="dash"/></a:ln></c:spPr></c:majorGridlines>`
  return (
    `<c:catAx><c:axId val="${EIXO_CAT}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/>` +
    `<c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/>` +
    `${linhaEixo}${textoEixo()}<c:crossAx val="${EIXO_VAL}"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>` +
    `<c:valAx><c:axId val="${EIXO_VAL}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/>${grade}` +
    `<c:numFmt formatCode="${escaparXml(grafico.formatoEixo)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>` +
    `<c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${textoEixo()}<c:crossAx val="${EIXO_CAT}"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx>`
  )
}

/**
 * `grafico`: { tipo: 'colunas' | 'linha', categorias: { ref, valores },
 * series: [{ nome, refNome, ref, valores, cor, esmaecer?, pontosDestacados? }],
 * formatoValores, formatoEixo }.
 */
export function xmlGrafico(grafico) {
  const series = grafico.series
    .map((serie, i) => (grafico.tipo === 'colunas' ? serieColunas(grafico, serie, i) : serieLinha(grafico, serie, i)))
    .join('')
  const plot =
    grafico.tipo === 'colunas'
      ? `<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series}<c:gapWidth val="80"/><c:overlap val="-8"/><c:axId val="${EIXO_CAT}"/><c:axId val="${EIXO_VAL}"/></c:barChart>`
      : `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${series}<c:marker val="1"/><c:axId val="${EIXO_CAT}"/><c:axId val="${EIXO_VAL}"/></c:lineChart>`

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    `<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${NS_REL_DOC}">` +
    '<c:date1904 val="0"/><c:lang val="pt-BR"/><c:roundedCorners val="0"/>' +
    `<c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>${plot}${eixos(grafico)}<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>` +
    `<c:legend><c:legendPos val="t"/><c:overlay val="0"/>${textoEixo(900, '#52525B')}</c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart>` +
    `<c:spPr>${preenchimento('#FFFFFF')}<a:ln><a:noFill/></a:ln></c:spPr>` +
    `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="pt-BR"/></a:p></c:txPr>` +
    '</c:chartSpace>'
  )
}

/* ---------- Pacote (zip) ---------- */

const ancoraGrafico = ({ ancora, tamanho }, shapeId, relId, nome) =>
  '<xdr:oneCellAnchor>' +
  `<xdr:from><xdr:col>${ancora.col}</xdr:col><xdr:colOff>${ancora.colOffPx * EMU_POR_PX}</xdr:colOff><xdr:row>${ancora.row}</xdr:row><xdr:rowOff>${ancora.rowOffPx * EMU_POR_PX}</xdr:rowOff></xdr:from>` +
  `<xdr:ext cx="${tamanho.largura * EMU_POR_PX}" cy="${tamanho.altura * EMU_POR_PX}"/>` +
  `<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${shapeId}" name="${escaparXml(nome)}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr>` +
  '<xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>' +
  '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">' +
  `<c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${NS_REL_DOC}" r:id="${relId}"/>` +
  '</a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:oneCellAnchor>'

const DRAWING_VAZIO =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"></xdr:wsDr>'

const RELS_VAZIO = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${NS_REL_PKG}"></Relationships>`

/** Sem entradas de pasta: o pacote OPC só deve conter as partes. */
const gravar = (zip, nome, conteudo) => zip.file(nome, conteudo, { createFolders: false })

const caminhoRels = (parte) => parte.replace(/([^/]+)$/, '_rels/$1.rels')

function proximoRelId(rels) {
  const ids = [...rels.matchAll(/Id="rId(\d+)"/g)].map((m) => Number(m[1]))
  return `rId${(ids.length ? Math.max(...ids) : 0) + 1}`
}

const adicionarRel = (rels, id, tipo, alvo) =>
  rels.replace('</Relationships>', `<Relationship Id="${id}" Type="${tipo}" Target="${alvo}"/></Relationships>`)

const adicionarOverride = (tipos, parte, contentType) =>
  tipos.includes(`PartName="${parte}"`)
    ? tipos
    : tipos.replace('</Types>', `<Override PartName="${parte}" ContentType="${contentType}"/></Types>`)

/**
 * Corrige bugs do ExcelJS que quebram imagens no Excel Web: `a16:creationId`
 * idêntico em todas as figuras (troca/estica logo e gráficos), `cNvPr id="1"`
 * colidindo com o canvas raiz, `editAs` inválido em `oneCellAnchor` e
 * `<a:ext>` zerado dentro de `<xdr:spPr>`.
 */
export function corrigirImagensDrawing(xml, desenho = 1) {
  let indice = 0
  return xml.replace(/<xdr:oneCellAnchor[^>]*>([\s\S]*?)<\/xdr:oneCellAnchor>/g, (original, interno) => {
    if (!interno.includes('<xdr:pic>')) return original
    indice += 1
    const guid = `{7C3AED00-0008-4000-${String(desenho).padStart(4, '0')}-${String(indice).padStart(12, '0')}}`
    const ext = interno.match(/<xdr:ext cx="(\d+)" cy="(\d+)"\/>/)
    let corrigido = interno
      .replace(/<xdr:cNvPr id="\d+" name="Picture \d+">/, `<xdr:cNvPr id="${indice + 1}" name="Picture ${indice}">`)
      .replace(/id="\{00000000-0008-0000-0000-000002000000\}"/, `id="${guid}"`)
    if (ext) corrigido = corrigido.replace(/<a:ext cx="0" cy="0"\/>/, `<a:ext cx="${ext[1]}" cy="${ext[2]}"/>`)
    return `<xdr:oneCellAnchor>${corrigido}</xdr:oneCellAnchor>`
  })
}

/** Resolve a aba pelo nome em `xl/workbook.xml` → caminho da parte (`xl/worksheets/sheetN.xml`). */
async function parteDaAba(zip, nomeAba) {
  const workbookXml = await zip.file('xl/workbook.xml').async('string')
  const workbookRels = await zip.file('xl/_rels/workbook.xml.rels').async('string')
  const sheet = [...workbookXml.matchAll(/<sheet\b[^>]*>/g)]
    .map((m) => m[0])
    .find((tag) => desescaparXml(tag.match(/\bname="([^"]*)"/)?.[1] ?? '') === nomeAba)
  const relId = sheet?.match(/r:id="([^"]+)"/)?.[1]
  const alvo =
    relId && workbookRels.match(new RegExp(`<Relationship[^>]*Id="${relId}"[^>]*>`))?.[0].match(/Target="([^"]+)"/)?.[1]
  if (!alvo) return null
  return alvo.startsWith('/') ? alvo.slice(1) : `xl/${alvo}`
}

/** Garante um drawing ligado à aba e devolve seu caminho (`xl/drawings/drawingN.xml`). */
async function drawingDaAba(zip, partePlanilha, tipos) {
  const relsPlanilha = caminhoRels(partePlanilha)
  let rels = (await zip.file(relsPlanilha)?.async('string')) ?? RELS_VAZIO
  const existente = rels.match(/<Relationship[^>]*Type="[^"]*\/drawing"[^>]*>/)?.[0]?.match(/Target="([^"]+)"/)?.[1]
  if (existente) {
    // Alvo OPC pode ser absoluto (`/xl/drawings/drawing1.xml`) ou relativo (`../drawings/drawing1.xml`).
    const parteExistente = existente.startsWith('/') ? existente.slice(1) : `xl/${existente.replace(/^\.\.\//, '')}`
    return { parte: parteExistente, tipos }
  }

  const usados = Object.keys(zip.files)
    .map((nome) => nome.match(/^xl\/drawings\/drawing(\d+)\.xml$/)?.[1])
    .filter(Boolean)
    .map(Number)
  const numero = (usados.length ? Math.max(...usados) : 0) + 1
  const parte = `xl/drawings/drawing${numero}.xml`
  const relId = proximoRelId(rels)
  rels = adicionarRel(rels, relId, REL_DRAWING, `../drawings/drawing${numero}.xml`)
  gravar(zip, relsPlanilha, rels)
  gravar(zip, parte, DRAWING_VAZIO)

  const planilha = await zip.file(partePlanilha).async('string')
  const tag = `<drawing r:id="${relId}"/>`
  const antesDe = planilha.match(
    /<(legacyDrawing|legacyDrawingHF|drawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b/
  )
  gravar(
    zip,
    partePlanilha,
    antesDe
      ? planilha.replace(antesDe[0], `${tag}${antesDe[0]}`)
      : planilha.replace('</worksheet>', `${tag}</worksheet>`)
  )

  return { parte, tipos: adicionarOverride(tipos, `/${parte}`, CT_DRAWING) }
}

/**
 * Corrige as imagens e injeta os gráficos nativos.
 * `graficos`: [{ aba, nome, ancora: { col, row, colOffPx, rowOffPx }, tamanho: { largura, altura }, ...xmlGrafico }].
 */
export async function finalizarPacoteXlsx(buffer, graficos = []) {
  const zip = await JSZip.loadAsync(buffer)

  for (const nome of Object.keys(zip.files)) {
    const desenho = nome.match(/^xl\/drawings\/drawing(\d+)\.xml$/)?.[1]
    if (desenho) gravar(zip, nome, corrigirImagensDrawing(await zip.file(nome).async('string'), Number(desenho)))
  }

  if (graficos.length) {
    let tipos = await zip.file('[Content_Types].xml').async('string')
    let numeroGrafico = Object.keys(zip.files).filter((n) => /^xl\/charts\/chart\d+\.xml$/.test(n)).length

    for (const grafico of graficos) {
      const partePlanilha = await parteDaAba(zip, grafico.aba)
      if (!partePlanilha) continue
      const drawing = await drawingDaAba(zip, partePlanilha, tipos)
      tipos = drawing.tipos

      numeroGrafico += 1
      const parteGrafico = `xl/charts/chart${numeroGrafico}.xml`
      gravar(zip, parteGrafico, xmlGrafico(grafico))
      tipos = adicionarOverride(tipos, `/${parteGrafico}`, CT_CHART)

      const relsDrawing = caminhoRels(drawing.parte)
      const rels = (await zip.file(relsDrawing)?.async('string')) ?? RELS_VAZIO
      const relId = proximoRelId(rels)
      gravar(zip, relsDrawing, adicionarRel(rels, relId, REL_CHART, `../charts/chart${numeroGrafico}.xml`))

      const xml = await zip.file(drawing.parte).async('string')
      const ids = [...xml.matchAll(/<xdr:cNvPr id="(\d+)"/g)].map((m) => Number(m[1]))
      const shapeId = (ids.length ? Math.max(...ids) : 1) + 1
      gravar(
        zip,
        drawing.parte,
        xml.replace('</xdr:wsDr>', `${ancoraGrafico(grafico, shapeId, relId, grafico.nome)}</xdr:wsDr>`)
      )
    }
    gravar(zip, '[Content_Types].xml', tipos)
  }

  const pacote = new JSZip()
  for (const arquivo of Object.values(zip.files).filter((f) => !f.dir)) {
    gravar(pacote, arquivo.name, await arquivo.async('uint8array'))
  }
  return pacote.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}
