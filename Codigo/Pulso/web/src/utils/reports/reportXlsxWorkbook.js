import { RECURSO_RELATORIO, formatPercentual } from "@/utils/reportUtils.js";
import { CORES_EXPORTACAO } from "./reportChartImages.js";
import {
  SEM_MOVIMENTO,
  formatDataBR,
  formatDataHoraGeracao,
  formatMesLongo,
  linhaTransacao,
} from "./reportExportFormat.js";
import { finalizarPacoteXlsx, refColuna } from "./xlsxNativeCharts.js";

const FORMATO_MOEDA = '"R$" #,##0.00;[Red]-"R$" #,##0.00';
const FORMATO_MOEDA_SEM_COR = '"R$" #,##0.00;-"R$" #,##0.00';
const FORMATO_VARIACAO_MOEDA = '+"R$" #,##0.00;-"R$" #,##0.00;"R$" 0.00';
const FORMATO_EIXO_MOEDA = '"R$" #,##0;-"R$" #,##0';
const FORMATO_DATA = "dd/mm/yyyy";
const FORMATO_PERCENTUAL = "0.0%";
const EMU_POR_PX = 9525;

const argb = (hex) => `FF${hex.replace("#", "").toUpperCase()}`;
const COR = {
  roxo: argb(CORES_EXPORTACAO.primaria),
  roxoSuave: "FFFAF8FF",
  roxoCabecalho: "FFF5F3FF",
  roxoBorda: "FFDDD6FE",
  receita: argb(CORES_EXPORTACAO.receita),
  despesa: argb(CORES_EXPORTACAO.despesa),
  texto: "FF18181B",
  textoSecundario: "FF52525B",
  textoSuave: "FF71717A",
  bordaForte: "FFD4D4D8",
  borda: "FFE4E4E7",
  bordaSuave: "FFF4F4F5",
  zebra: "FFFAFAFB",
  branco: "FFFFFFFF",
};

const numero = (v) => (v == null ? null : Number(v));
const fracao = (percentual) =>
  percentual == null ? null : Number(percentual) / 100;
const moedaTexto = (v) =>
  Number(v ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const preenchimento = (cor) => ({
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: cor },
});
const traco = (cor = COR.borda, style = "thin") => ({
  style,
  color: { argb: cor },
});

/** Data civil sem deslocamento de fuso: o ExcelJS serializa em UTC. */
const dataExcel = (iso) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};

const base64DaImagem = (dataUrl) => dataUrl.slice(dataUrl.indexOf(",") + 1);

/** Gráficos nativos de cada workbook, injetados no zip por `gerarBufferRelatorio`. */
const graficosDoWorkbook = new WeakMap();

export const graficosNativos = (workbook) =>
  graficosDoWorkbook.get(workbook) ?? [];

function estilizarCabecalho(row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: COR.branco } };
    cell.fill = preenchimento(COR.roxo);
    cell.alignment = { vertical: "middle" };
    cell.border = {
      top: traco(COR.roxo),
      bottom: traco(COR.roxo),
      left: traco(COR.roxo),
      right: traco(COR.roxo),
    };
  });
}

/**
 * Aba de tabela: cabeçalho roxo congelado, grade delimitada com linhas zebradas,
 * autofiltro e formatos por coluna. `colunas`: [{ header, key, width, formato }].
 */
function abaTabela(workbook, nome, colunas, linhas) {
  const sheet = workbook.addWorksheet(nome, {
    views: [{ state: "frozen", ySplit: 1 }],
    properties: { tabColor: { argb: COR.roxo } },
  });
  sheet.columns = colunas.map(({ header, key, width }) => ({
    header,
    key,
    width,
  }));
  estilizarCabecalho(sheet.getRow(1));

  if (!linhas.length) {
    const row = sheet.addRow({ [colunas[0].key]: SEM_MOVIMENTO });
    row.height = 22;
    row.getCell(1).font = { italic: true, color: { argb: COR.textoSuave } };
    return sheet;
  }

  linhas.forEach((linha) => sheet.addRow(linha));
  colunas.forEach(({ key, formato }) => {
    if (formato) sheet.getColumn(key).numFmt = formato;
  });
  const ultimaLinha = sheet.rowCount;
  for (let r = 2; r <= ultimaLinha; r += 1) {
    const row = sheet.getRow(r);
    row.height = 20;
    for (let c = 1; c <= colunas.length; c += 1) {
      const cell = row.getCell(c);
      cell.border = {
        bottom: r === ultimaLinha ? traco(COR.bordaForte) : traco(COR.borda),
        left: c === 1 ? traco(COR.bordaForte) : traco(COR.bordaSuave),
        right:
          c === colunas.length ? traco(COR.bordaForte) : traco(COR.bordaSuave),
      };
      if (r % 2 === 1) cell.fill = preenchimento(COR.zebra);
    }
  }
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: colunas.length },
  };
  return sheet;
}

/* ---------- Aba Resumo: grade B..I com colunas de respiro D e G ---------- */

const COL_INI = 2; // B
const COL_FIM = 9; // I
const COLUNAS_CARTOES = [2, 5, 8]; // B..C, E..F, H..I (D e G são respiro)

/** Mescla mantendo o estilo de cada célula (o `mergeCells` apagaria o contorno). */
function mesclar(sheet, r1, c1, r2, c2, valor, estilo = {}) {
  if (r1 !== r2 || c1 !== c2) sheet.mergeCellsWithoutStyle(r1, c1, r2, c2);
  const cell = sheet.getCell(r1, c1);
  cell.value = valor;
  Object.assign(cell, estilo);
  return cell;
}

/** Preenche fundo e aplica bordas externas (e internas opcionais) num retângulo. */
function caixaDelimitada(
  sheet,
  r1,
  c1,
  r2,
  c2,
  { fundo, borda = COR.bordaForte, topo, base, internasH } = {},
) {
  for (let r = r1; r <= r2; r += 1) {
    for (let c = c1; c <= c2; c += 1) {
      const cell = sheet.getCell(r, c);
      if (fundo) cell.fill = preenchimento(fundo);
      const border = { ...(cell.border ?? {}) };
      if (r === r1) border.top = topo ?? traco(borda);
      else if (internasH) border.top = traco(internasH);
      if (r === r2) border.bottom = base ?? traco(borda);
      else if (internasH) border.bottom = traco(internasH);
      if (c === c1) border.left = traco(borda);
      if (c === c2) border.right = traco(borda);
      cell.border = border;
    }
  }
}

function tituloSecao(sheet, linha, titulo, subtitulo = "") {
  sheet.getRow(linha).height = 22;
  if (subtitulo) {
    mesclar(sheet, linha, COL_INI, linha, 5, titulo, {
      font: { bold: true, size: 11, color: { argb: COR.texto } },
      alignment: { vertical: "bottom" },
    });
    mesclar(sheet, linha, 6, linha, COL_FIM, subtitulo, {
      font: { size: 9, color: { argb: COR.textoSuave } },
      alignment: { horizontal: "right", vertical: "bottom" },
    });
  } else {
    mesclar(sheet, linha, COL_INI, linha, COL_FIM, titulo, {
      font: { bold: true, size: 11, color: { argb: COR.texto } },
      alignment: { vertical: "bottom" },
    });
  }
  return linha + 1;
}

function cabecalhoResumo(workbook, sheet, { resumo, usuario, logo, geradoEm }) {
  sheet.getRow(1).height = 10;
  sheet.getRow(2).height = 24;
  sheet.getRow(3).height = 18;
  sheet.getRow(4).height = 20;

  caixaDelimitada(sheet, 2, COL_INI, 4, COL_FIM, {
    fundo: COR.roxoSuave,
    borda: COR.roxoBorda,
    base: traco(COR.roxo, "medium"),
  });

  if (logo) {
    mesclar(sheet, 2, COL_INI, 4, 4, "");
    const id = workbook.addImage({
      base64: base64DaImagem(logo),
      extension: "png",
    });
    sheet.addImage(id, {
      tl: {
        nativeCol: COL_INI - 1,
        nativeColOff: 14 * EMU_POR_PX,
        nativeRow: 1,
        nativeRowOff: 16 * EMU_POR_PX,
      },
      ext: { width: 158, height: 48 },
    });
  } else {
    mesclar(sheet, 2, COL_INI, 4, 4, "Pulso", {
      font: { bold: true, size: 20, color: { argb: COR.roxo } },
      alignment: { indent: 1, vertical: "middle" },
    });
  }

  mesclar(sheet, 2, 5, 2, COL_FIM, "Relatório financeiro", {
    font: { bold: true, size: 15, color: { argb: COR.texto } },
    alignment: { horizontal: "right", indent: 1, vertical: "bottom" },
  });
  mesclar(sheet, 3, 5, 3, COL_FIM, resumo.periodo?.rotulo ?? "", {
    font: { bold: true, size: 11, color: { argb: COR.roxo } },
    alignment: { horizontal: "right", indent: 1, vertical: "middle" },
  });
  const meta = `${usuario ? `${usuario}  ·  ` : ""}Gerado em ${formatDataHoraGeracao(geradoEm)}`;
  mesclar(sheet, 4, 5, 4, COL_FIM, meta, {
    font: { size: 8.5, color: { argb: COR.textoSuave } },
    alignment: { horizontal: "right", indent: 1, vertical: "middle" },
  });
  return 5;
}

function cartoesComparativo(sheet, linha, resumo) {
  const { receitas, despesas, saldo } = resumo.comparativo ?? {};
  const saldoNegativo = Number(saldo?.atual ?? 0) < 0;
  const seta = (v) =>
    v == null || Number(v) === 0 ? "" : Number(v) > 0 ? "▲ " : "▼ ";
  const cartoes = [
    {
      rotulo: "Receitas",
      item: receitas,
      cor: COR.receita,
      variacao: formatPercentual(receitas?.variacaoPercentual, { sinal: true }),
      bruto: receitas?.variacaoPercentual,
    },
    {
      rotulo: "Despesas",
      item: despesas,
      cor: COR.despesa,
      variacao: formatPercentual(despesas?.variacaoPercentual, { sinal: true }),
      bruto: despesas?.variacaoPercentual,
    },
    {
      rotulo: "Saldo do período",
      item: saldo,
      cor: saldoNegativo ? COR.despesa : COR.roxo,
      variacao: `${Number(saldo?.variacaoValor ?? 0) >= 0 ? "+" : "−"}${moedaTexto(Math.abs(Number(saldo?.variacaoValor ?? 0)))}`,
      bruto: saldo?.variacaoValor,
    },
  ];

  sheet.getRow(linha).height = 20;
  sheet.getRow(linha + 1).height = 30;
  sheet.getRow(linha + 2).height = 22;

  cartoes.forEach(({ rotulo, item, cor, variacao, bruto }, i) => {
    const c1 = COLUNAS_CARTOES[i];
    const c2 = c1 + 1;
    caixaDelimitada(sheet, linha, c1, linha + 2, c2, {
      fundo: COR.branco,
      borda: COR.bordaForte,
      topo: traco(cor, "medium"),
    });
    for (let c = c1; c <= c2; c += 1) {
      const rodape = sheet.getCell(linha + 2, c);
      rodape.fill = preenchimento(COR.zebra);
      rodape.border = { ...rodape.border, top: traco(COR.bordaSuave) };
    }

    mesclar(sheet, linha, c1, linha, c2, rotulo, {
      font: { bold: true, size: 9.5, color: { argb: COR.textoSecundario } },
      alignment: { indent: 1, vertical: "bottom" },
    });
    mesclar(sheet, linha + 1, c1, linha + 1, c2, numero(item?.atual), {
      font: { bold: true, size: 15, color: { argb: cor } },
      numFmt: FORMATO_MOEDA_SEM_COR,
      alignment: { indent: 1, vertical: "middle", horizontal: "left" },
    });
    mesclar(
      sheet,
      linha + 2,
      c1,
      linha + 2,
      c2,
      `${seta(bruto)}${variacao}  ·  ant. ${moedaTexto(item?.anterior)}`,
      {
        font: { size: 8.5, color: { argb: COR.textoSuave } },
        alignment: { indent: 1, vertical: "middle" },
      },
    );
  });
  return linha + 3;
}

/**
 * Renderiza uma tabela delimitada na grade `B..I` com cabeçalho roxo, divisórias
 * verticais/horizontais e linhas zebradas.
 * `faixas`: [{ c1, c2, titulo, alinhar, formato, negrito, corTexto }]
 */
function tabelaDelimitadaResumo(
  sheet,
  linha,
  faixas,
  dados,
  { rodapeDestaque = false } = {},
) {
  sheet.getRow(linha).height = 23;
  faixas.forEach(({ c1, c2, titulo, alinhar = "left" }, idx) => {
    for (let c = c1; c <= c2; c += 1) {
      const cell = sheet.getCell(linha, c);
      cell.fill = preenchimento(COR.roxo);
      cell.border = {
        top: traco(COR.roxo),
        bottom: traco(COR.roxo),
        left: idx === 0 && c === c1 ? traco(COR.roxo) : undefined,
        right:
          idx === faixas.length - 1 && c === c2
            ? traco(COR.roxo)
            : traco("FF9353D3"),
      };
    }
    mesclar(sheet, linha, c1, linha, c2, titulo, {
      font: { bold: true, size: 9.5, color: { argb: COR.branco } },
      alignment: { horizontal: alinhar, indent: 1, vertical: "middle" },
    });
  });

  dados.forEach((valores, i) => {
    const r = linha + 1 + i;
    const ehUltimo = i === dados.length - 1;
    const destacar = rodapeDestaque && ehUltimo;
    const fundo = destacar
      ? COR.roxoCabecalho
      : i % 2 === 1
        ? COR.zebra
        : COR.branco;
    sheet.getRow(r).height = 21;

    faixas.forEach(
      ({ c1, c2, alinhar = "left", formato, negrito, corTexto }, idx) => {
        for (let c = c1; c <= c2; c += 1) {
          const cell = sheet.getCell(r, c);
          cell.fill = preenchimento(fundo);
          cell.border = {
            top: destacar ? traco(COR.roxoBorda) : traco(COR.borda),
            bottom: ehUltimo ? traco(COR.bordaForte) : traco(COR.borda),
            left:
              idx === 0 && c === c1
                ? traco(COR.bordaForte)
                : c === c1
                  ? traco(COR.borda)
                  : undefined,
            right:
              idx === faixas.length - 1 && c === c2
                ? traco(COR.bordaForte)
                : undefined,
          };
        }
        const bruto = valores[idx];
        const formatoLinha =
          typeof formato === "function" ? formato(bruto, i) : formato;
        const celula = mesclar(sheet, r, c1, r, c2, bruto ?? "—", {
          font: {
            bold: destacar || Boolean(negrito),
            size: 9.5,
            color: { argb: corTexto ?? COR.texto },
          },
          alignment: { horizontal: alinhar, indent: 1, vertical: "middle" },
        });
        if (formatoLinha && typeof bruto === "number")
          celula.numFmt = formatoLinha;
      },
    );
  });

  return linha + 1 + dados.length;
}

function secaoMetricasResumo(sheet, linha, metricas = {}) {
  const { mediaDiaria, diaMaisCaro, categoriaQueMaisCresceu } = metricas;
  const faixas = [
    { c1: 2, c2: 5, titulo: "Indicador" },
    {
      c1: 6,
      c2: 7,
      titulo: "Valor",
      alinhar: "right",
      negrito: true,
      formato: (_, i) => (i === 2 ? FORMATO_VARIACAO_MOEDA : FORMATO_MOEDA),
    },
    { c1: 8, c2: 9, titulo: "Referência", corTexto: COR.textoSuave },
  ];
  const dados = [
    [
      "Média diária de gastos",
      numero(mediaDiaria),
      "Por dia considerado no período",
    ],
    [
      "Dia mais caro",
      diaMaisCaro ? numero(diaMaisCaro.total) : null,
      diaMaisCaro ? formatDataBR(diaMaisCaro.data) : "—",
    ],
    [
      "Categoria que mais cresceu",
      categoriaQueMaisCresceu
        ? numero(categoriaQueMaisCresceu.variacaoValor)
        : null,
      categoriaQueMaisCresceu?.categoria?.nome ?? "—",
    ],
  ];
  return tabelaDelimitadaResumo(sheet, linha, faixas, dados);
}

function secaoRecursosResumo(sheet, linha, gastosPorRecurso = []) {
  const ativos = gastosPorRecurso.filter((r) => Number(r.valor) > 0);
  if (!ativos.length) {
    sheet.getRow(linha).height = 24;
    caixaDelimitada(sheet, linha, COL_INI, linha, COL_FIM, {
      fundo: COR.zebra,
      borda: COR.bordaForte,
    });
    mesclar(sheet, linha, COL_INI, linha, COL_FIM, SEM_MOVIMENTO, {
      font: { italic: true, size: 9.5, color: { argb: COR.textoSuave } },
      alignment: { horizontal: "center", vertical: "middle" },
    });
    return linha + 1;
  }

  const total = ativos.reduce((soma, r) => soma + Number(r.valor), 0);
  const faixas = [
    { c1: 2, c2: 5, titulo: "Recurso" },
    {
      c1: 6,
      c2: 7,
      titulo: "Valor gasto",
      alinhar: "right",
      negrito: true,
      formato: FORMATO_MOEDA,
    },
    {
      c1: 8,
      c2: 9,
      titulo: "% das despesas",
      alinhar: "right",
      formato: FORMATO_PERCENTUAL,
      corTexto: COR.textoSecundario,
    },
  ];
  const dados = [
    ...ativos.map((r) => [
      RECURSO_RELATORIO[r.recurso]?.label ?? r.recurso,
      numero(r.valor),
      fracao(r.percentual),
    ]),
    ["Total de despesas", total, 1],
  ];
  return tabelaDelimitadaResumo(sheet, linha, faixas, dados, {
    rodapeDestaque: true,
  });
}

/** Painel com cabeçalho e borda envolvendo o gráfico nativo (interativo) em `B..I`. */
function painelGraficoResumo(
  workbook,
  sheet,
  linha,
  titulo,
  subtitulo,
  grafico,
) {
  const linhasCorpo = 11;
  const rFim = linha + linhasCorpo;

  sheet.getRow(linha).height = 23;
  caixaDelimitada(sheet, linha, COL_INI, linha, COL_FIM, {
    fundo: COR.roxoCabecalho,
    borda: COR.bordaForte,
    base: traco(COR.borda),
  });
  mesclar(sheet, linha, COL_INI, linha, 5, titulo, {
    font: { bold: true, size: 10, color: { argb: COR.texto } },
    alignment: { indent: 1, vertical: "middle" },
  });
  mesclar(sheet, linha, 6, linha, COL_FIM, subtitulo, {
    font: { size: 8.5, color: { argb: COR.textoSuave } },
    alignment: { horizontal: "right", indent: 1, vertical: "middle" },
  });

  for (let r = linha + 1; r <= rFim; r += 1) sheet.getRow(r).height = 20;
  caixaDelimitada(sheet, linha + 1, COL_INI, rFim, COL_FIM, {
    fundo: COR.branco,
    borda: COR.bordaForte,
    topo: traco(COR.borda),
  });

  graficosDoWorkbook.get(workbook)?.push({
    ...grafico,
    aba: sheet.name,
    nome: titulo,
    ancora: { col: COL_INI - 1, colOffPx: 14, row: linha, rowOffPx: 10 },
    tamanho: { largura: 676, altura: 267 },
  });
  return rFim + 1;
}

/** Séries do Resumo apontando para as abas de dados (linha 1 = cabeçalho). */
function graficosDaSerie(serie, mesesDestaque = []) {
  if (!serie.length) return null;
  const ultima = serie.length + 1;
  const categorias = (aba) => ({
    ref: refColuna(aba, "A", 2, ultima),
    valores: serie.map((s) => formatMesLongo(s.mes)),
  });
  const destaque = new Set(mesesDestaque);
  const esmaecer = destaque.size
    ? serie.flatMap((s, i) => (destaque.has(s.mes) ? [] : [i]))
    : [];
  const valores = (campo) => serie.map((s) => numero(s[campo]));
  const formatos = {
    formatoValores: FORMATO_MOEDA_SEM_COR,
    formatoEixo: FORMATO_EIXO_MOEDA,
  };

  const fluxoAba = "Receitas x Despesas";
  const saldoAba = "Evolução do saldo";
  const serieFluxo = (nome, coluna, campo, cor) => ({
    nome,
    refNome: refColuna(fluxoAba, coluna, 1, 1),
    ref: refColuna(fluxoAba, coluna, 2, ultima),
    valores: valores(campo),
    cor,
    esmaecer,
  });
  return {
    fluxo: {
      tipo: "colunas",
      categorias: categorias(fluxoAba),
      series: [
        serieFluxo("Receitas", "B", "receitas", CORES_EXPORTACAO.receita),
        serieFluxo("Despesas", "C", "despesas", CORES_EXPORTACAO.despesa),
      ],
      ...formatos,
    },
    saldo: {
      tipo: "linha",
      categorias: categorias(saldoAba),
      series: [
        {
          nome: "Saldo acumulado",
          refNome: refColuna(saldoAba, "C", 1, 1),
          ref: refColuna(saldoAba, "C", 2, ultima),
          valores: valores("saldoAcumulado"),
          cor: CORES_EXPORTACAO.primaria,
          pontosDestacados: valores("saldoAcumulado").flatMap((v, idx) =>
            v < 0 ? [{ idx, cor: CORES_EXPORTACAO.despesa }] : [],
          ),
        },
      ],
      ...formatos,
    },
  };
}

function espaco(sheet, linha, altura = 12) {
  sheet.getRow(linha).height = altura;
  return linha + 1;
}

function abaResumo(workbook, { resumo, usuario, logo, geradoEm }) {
  const sheet = workbook.addWorksheet("Resumo", {
    views: [{ showGridLines: false }],
    properties: { tabColor: { argb: COR.roxo } },
    pageSetup: {
      paperSize: 9,
      orientation: "portrait",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      margins: {
        left: 0.35,
        right: 0.35,
        top: 0.45,
        bottom: 0.45,
        header: 0.2,
        footer: 0.2,
      },
    },
  });
  sheet.columns = [
    { width: 3 }, // A: margem esquerda
    { width: 17 }, // B: cartão 1
    { width: 15 }, // C: cartão 1
    { width: 2.5 }, // D: respiro
    { width: 17 }, // E: cartão 2
    { width: 15 }, // F: cartão 2
    { width: 2.5 }, // G: respiro
    { width: 17 }, // H: cartão 3
    { width: 15 }, // I: cartão 3
    { width: 3 }, // J: margem direita
  ];
  sheet.headerFooter.oddFooter =
    "&L&8Pulso · Relatório financeiro&R&8Página &P de &N";

  const anterior = resumo.periodo?.anterior?.rotulo ?? "o período anterior";
  const rotulo = resumo.periodo?.rotulo ?? "";

  let linha = cabecalhoResumo(workbook, sheet, {
    resumo,
    usuario,
    logo,
    geradoEm,
  });
  linha = espaco(sheet, linha, 14);

  linha = tituloSecao(
    sheet,
    linha,
    "Resumo do período",
    `Comparado com ${anterior}`,
  );
  linha = espaco(sheet, linha, 6);
  linha = cartoesComparativo(sheet, linha, resumo);

  linha = espaco(sheet, linha, 14);
  linha = tituloSecao(sheet, linha, "Indicadores rápidos", rotulo);
  linha = espaco(sheet, linha, 6);
  linha = secaoMetricasResumo(sheet, linha, resumo.metricas);

  linha = espaco(sheet, linha, 14);
  linha = tituloSecao(
    sheet,
    linha,
    "Gastos por recurso",
    "Participação nas despesas do período",
  );
  linha = espaco(sheet, linha, 6);
  linha = secaoRecursosResumo(sheet, linha, resumo.gastosPorRecurso);

  const subtituloSerie =
    resumo.periodo?.tipo === "mes"
      ? "Últimos 6 meses · período em destaque"
      : rotulo;
  const graficos = graficosDaSerie(
    resumo.serieMensal ?? [],
    resumo.periodo?.meses,
  );
  if (graficos) {
    [
      ["Receitas x despesas", graficos.fluxo],
      ["Evolução do saldo acumulado", graficos.saldo],
    ].forEach(([titulo, grafico]) => {
      linha = espaco(sheet, linha, 14);
      linha = painelGraficoResumo(
        workbook,
        sheet,
        linha,
        titulo,
        subtituloSerie,
        grafico,
      );
    });
  }

  linha = espaco(sheet, linha, 10);
  mesclar(
    sheet,
    linha,
    COL_INI,
    linha,
    COL_FIM,
    `Pulso · Relatório gerado em ${formatDataHoraGeracao(geradoEm)} · valores em reais (R$). Consulte as demais abas para o detalhamento completo.`,
    {
      font: { italic: true, size: 8.5, color: { argb: COR.textoSuave } },
      alignment: { horizontal: "center", vertical: "middle" },
    },
  );
}

/**
 * Monta a planilha do relatório (TASK-250). Recebe o construtor do ExcelJS por
 * injeção para a lib pesada só ser carregada no clique. Gere o arquivo com
 * `gerarBufferRelatorio` para incluir os gráficos nativos.
 */
export function montarWorkbookRelatorio(
  ExcelJS,
  { resumo, transacoes = [], usuario, logo, geradoEm = new Date() },
) {
  const workbook = new ExcelJS.Workbook();
  graficosDoWorkbook.set(workbook, []);
  workbook.creator = "Pulso";
  workbook.created = geradoEm;

  abaResumo(workbook, { resumo, usuario, logo, geradoEm });

  const abaTransacoes = abaTabela(
    workbook,
    "Transações",
    [
      { header: "Data", key: "data", width: 12, formato: FORMATO_DATA },
      { header: "Descrição", key: "descricao", width: 36 },
      { header: "Tipo", key: "tipo", width: 14 },
      { header: "Categoria", key: "categoria", width: 20 },
      { header: "Recurso", key: "recurso", width: 24 },
      { header: "Valor", key: "valor", width: 16, formato: FORMATO_MOEDA },
      { header: "Tags", key: "tags", width: 24 },
    ],
    transacoes.map((tx) => {
      const l = linhaTransacao(tx);
      return { ...l, data: dataExcel(l.data) };
    }),
  );
  transacoes.forEach((tx, i) => {
    const cor =
      tx.tipo === "RECEITA"
        ? COR.receita
        : tx.tipo === "DESPESA"
          ? COR.despesa
          : null;
    if (cor) abaTransacoes.getCell(i + 2, 6).font = { color: { argb: cor } };
  });

  const serie = resumo.serieMensal ?? [];
  abaTabela(
    workbook,
    "Receitas x Despesas",
    [
      { header: "Mês", key: "mes", width: 12 },
      {
        header: "Receitas",
        key: "receitas",
        width: 16,
        formato: FORMATO_MOEDA,
      },
      {
        header: "Despesas",
        key: "despesas",
        width: 16,
        formato: FORMATO_MOEDA,
      },
      { header: "Saldo", key: "saldo", width: 16, formato: FORMATO_MOEDA },
    ],
    serie.map((s) => ({
      mes: formatMesLongo(s.mes),
      receitas: numero(s.receitas),
      despesas: numero(s.despesas),
      saldo: numero(s.saldo),
    })),
  );

  const recursos = (resumo.gastosPorRecurso ?? []).filter(
    (r) => Number(r.valor) > 0,
  );
  abaTabela(
    workbook,
    "Gastos por recurso",
    [
      { header: "Recurso", key: "recurso", width: 22 },
      { header: "Valor", key: "valor", width: 16, formato: FORMATO_MOEDA },
      {
        header: "% das despesas",
        key: "percentual",
        width: 16,
        formato: FORMATO_PERCENTUAL,
      },
    ],
    recursos.map((r) => ({
      recurso: RECURSO_RELATORIO[r.recurso]?.label ?? r.recurso,
      valor: numero(r.valor),
      percentual: fracao(r.percentual),
    })),
  );

  abaTabela(
    workbook,
    "Evolução do saldo",
    [
      { header: "Mês", key: "mes", width: 12 },
      {
        header: "Saldo do mês",
        key: "saldo",
        width: 18,
        formato: FORMATO_MOEDA,
      },
      {
        header: "Saldo acumulado",
        key: "saldoAcumulado",
        width: 18,
        formato: FORMATO_MOEDA,
      },
    ],
    serie.map((s) => ({
      mes: formatMesLongo(s.mes),
      saldo: numero(s.saldo),
      saldoAcumulado: numero(s.saldoAcumulado),
    })),
  );

  abaTabela(
    workbook,
    "Maiores gastos",
    [
      { header: "#", key: "posicao", width: 5 },
      { header: "Descrição", key: "descricao", width: 34 },
      { header: "Categoria", key: "categoria", width: 20 },
      { header: "Recurso", key: "recurso", width: 20 },
      { header: "Data", key: "data", width: 12, formato: FORMATO_DATA },
      { header: "Valor", key: "valor", width: 16, formato: FORMATO_MOEDA },
    ],
    (resumo.maioresGastos ?? []).map((g, i) => ({
      posicao: i + 1,
      descricao: g.descricao ?? "",
      categoria: g.categoria?.nome ?? "Sem categoria",
      recurso: RECURSO_RELATORIO[g.recurso]?.label ?? g.recurso,
      data: dataExcel(g.data),
      valor: numero(g.valor),
    })),
  );

  abaTabela(
    workbook,
    "Categorias",
    [
      { header: "Categoria", key: "nome", width: 26 },
      {
        header: "Gasto nos meses do gráfico",
        key: "total",
        width: 26,
        formato: FORMATO_MOEDA,
      },
    ],
    (resumo.categoriasDisponiveis ?? []).map((c) => ({
      nome: c.nome,
      total: numero(c.total),
    })),
  );

  return workbook;
}

/** Serializa o workbook e injeta os gráficos nativos do Excel no pacote. */
export async function gerarBufferRelatorio(workbook) {
  const buffer = await workbook.xlsx.writeBuffer();
  return finalizarPacoteXlsx(buffer, graficosNativos(workbook));
}
