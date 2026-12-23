import { formatEixoMoeda, formatMesEixo, serieAtravessaAnos } from '@/utils/reportUtils.js'

/** Paleta clara fixa: os arquivos exportados não dependem do tema da tela. */
export const CORES_EXPORTACAO = {
  primaria: '#7C3AED',
  receita: '#16A34A',
  despesa: '#DC2626',
  grade: '#E4E4E7',
  texto: '#71717A',
  zero: '#A1A1AA',
}

export const TAMANHO_GRAFICO = { largura: 760, altura: 300 }

const FONTE = 'Helvetica, Arial, sans-serif'
const MARGEM = { topo: 34, direita: 16, base: 34, esquerda: 72 }

const escaparXml = (texto) =>
  String(texto).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function passoBonito(bruto) {
  if (!(bruto > 0)) return 1
  const expoente = 10 ** Math.floor(Math.log10(bruto))
  const fracao = bruto / expoente
  const bonito = fracao <= 1 ? 1 : fracao <= 2 ? 2 : fracao <= 2.5 ? 2.5 : fracao <= 5 ? 5 : 10
  return bonito * expoente
}

/** Escala "redonda" do eixo Y que sempre inclui o zero. */
export function escalaY(valores, divisoes = 4) {
  let min = Math.min(0, ...valores)
  let max = Math.max(0, ...valores)
  if (min === max) max = min + 100
  // Passo mínimo de R$ 1: o eixo mostra reais inteiros e passos fracionados repetiriam rótulos.
  const passo = Math.max(1, passoBonito((max - min) / divisoes))
  min = Math.floor(min / passo) * passo
  max = Math.ceil(max / passo) * passo
  const ticks = []
  for (let v = min; v <= max + passo / 2; v += passo) ticks.push(Math.round(v * 100) / 100)
  return { min, max, ticks }
}

function moldura({ largura, altura }, escala, rotulos, conteudo, legenda = '') {
  const areaAltura = altura - MARGEM.topo - MARGEM.base
  const y = (v) => MARGEM.topo + areaAltura - ((v - escala.min) / (escala.max - escala.min)) * areaAltura
  const grade = escala.ticks
    .map(
      (t) =>
        `<line x1="${MARGEM.esquerda}" x2="${largura - MARGEM.direita}" y1="${y(t)}" y2="${y(t)}" stroke="${CORES_EXPORTACAO.grade}" stroke-dasharray="4 6"/>` +
        `<text x="${MARGEM.esquerda - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${CORES_EXPORTACAO.texto}">${escaparXml(formatEixoMoeda(t))}</text>`
    )
    .join('')
  const eixoX = rotulos
    .map(
      (r) =>
        `<text x="${r.x}" y="${altura - MARGEM.base + 20}" text-anchor="middle" font-size="11" fill="${CORES_EXPORTACAO.texto}">${escaparXml(r.texto)}</text>`
    )
    .join('')
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" font-family="${FONTE}">` +
    `<rect width="${largura}" height="${altura}" fill="#FFFFFF"/>${legenda}${grade}${conteudo(y)}${eixoX}</svg>`
  )
}

function legendaItens(itens, largura) {
  let x = largura - MARGEM.direita
  return itens
    .slice()
    .reverse()
    .map(({ cor, texto }) => {
      x -= texto.length * 6.5 + 26
      return `<rect x="${x}" y="8" width="10" height="10" rx="2" fill="${cor}"/><text x="${x + 15}" y="17" font-size="11" fill="${CORES_EXPORTACAO.texto}">${escaparXml(texto)}</text>`
    })
    .join('')
}

/** Barras agrupadas de receitas x despesas; meses fora do destaque ficam esmaecidos. */
export function svgReceitasDespesas(serie = [], { mesesDestaque = [], tamanho = TAMANHO_GRAFICO } = {}) {
  const { largura } = tamanho
  const dados = serie.map((s) => ({ mes: s.mes, receitas: Number(s.receitas), despesas: Number(s.despesas) }))
  const escala = escalaY(dados.flatMap((d) => [d.receitas, d.despesas]))
  const comAno = serieAtravessaAnos(serie)
  const destaque = new Set(mesesDestaque)
  const banda = (largura - MARGEM.esquerda - MARGEM.direita) / Math.max(dados.length, 1)
  const barra = Math.min(24, banda * 0.3)
  const centro = (i) => MARGEM.esquerda + banda * i + banda / 2
  const rotulos = dados.map((d, i) => ({ x: centro(i), texto: formatMesEixo(d.mes, comAno) }))

  const conteudo = (y) =>
    dados
      .map((d, i) => {
        const opacidade = destaque.size === 0 || destaque.has(d.mes) ? 1 : 0.35
        const barraSvg = (valor, x, cor) =>
          `<rect x="${x}" y="${Math.min(y(valor), y(0))}" width="${barra}" height="${Math.abs(y(0) - y(valor))}" rx="3" fill="${cor}" fill-opacity="${opacidade}"/>`
        return (
          barraSvg(d.receitas, centro(i) - barra - 2, CORES_EXPORTACAO.receita) +
          barraSvg(d.despesas, centro(i) + 2, CORES_EXPORTACAO.despesa)
        )
      })
      .join('')

  const legenda = legendaItens(
    [
      { cor: CORES_EXPORTACAO.receita, texto: 'Receitas' },
      { cor: CORES_EXPORTACAO.despesa, texto: 'Despesas' },
    ],
    largura
  )
  return moldura(tamanho, escala, rotulos, conteudo, legenda)
}

/** Linha do saldo (do mês ou acumulado) com a linha do zero; pontos negativos em vermelho. */
export function svgEvolucaoSaldo(serie = [], { campo = 'saldo', tamanho = TAMANHO_GRAFICO } = {}) {
  const { largura } = tamanho
  const dados = serie.map((s) => ({ mes: s.mes, valor: Number(s[campo]) }))
  const escala = escalaY(dados.map((d) => d.valor))
  const comAno = serieAtravessaAnos(serie)
  const passo = (largura - MARGEM.esquerda - MARGEM.direita) / Math.max(dados.length, 1)
  const x = (i) => MARGEM.esquerda + passo * i + passo / 2
  const rotulos = dados.map((d, i) => ({ x: x(i), texto: formatMesEixo(d.mes, comAno) }))

  const conteudo = (y) => {
    if (!dados.length) return ''
    const pontos = dados.map((d, i) => `${x(i)},${y(d.valor)}`).join(' ')
    const area = `${x(0)},${y(0)} ${pontos} ${x(dados.length - 1)},${y(0)}`
    const zero = `<line x1="${MARGEM.esquerda}" x2="${largura - MARGEM.direita}" y1="${y(0)}" y2="${y(0)}" stroke="${CORES_EXPORTACAO.zero}" stroke-dasharray="5 5"/>`
    const circulos = dados
      .map(
        (d, i) =>
          `<circle cx="${x(i)}" cy="${y(d.valor)}" r="4" fill="${d.valor < 0 ? CORES_EXPORTACAO.despesa : CORES_EXPORTACAO.primaria}" stroke="#FFFFFF" stroke-width="2"/>`
      )
      .join('')
    return (
      `<polygon points="${area}" fill="${CORES_EXPORTACAO.primaria}" fill-opacity="0.1"/>${zero}` +
      `<polyline points="${pontos}" fill="none" stroke="${CORES_EXPORTACAO.primaria}" stroke-width="2.5" stroke-linejoin="round"/>${circulos}`
    )
  }
  return moldura(tamanho, escala, rotulos, conteudo)
}

/** Rasteriza o SVG em PNG (data URL) via canvas; `escala` 2 para ficar nítido na impressão. */
export function svgParaPng(svg, { largura, altura } = TAMANHO_GRAFICO, escala = 2) {
  return new Promise((resolve, reject) => {
    const imagem = new Image()
    imagem.onload = () => {
      // Exceção dentro do callback não chega ao `reject`: sem o try/catch a Promise travaria.
      try {
        const canvas = document.createElement('canvas')
        canvas.width = largura * escala
        canvas.height = altura * escala
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas 2D indisponível.')
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/png'))
      } catch (erro) {
        reject(erro)
      }
    }
    imagem.onerror = () => reject(new Error('Não foi possível gerar a imagem do gráfico.'))
    imagem.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

/** Logo do Pulso (versão para fundo claro) como data URL; `null` se não carregar. */
export async function carregarLogoPulso(url = `${import.meta.env.BASE_URL}brand/LogoMClaro.png`) {
  try {
    const resposta = await fetch(url)
    if (!resposta.ok) return null
    const blob = await resposta.blob()
    return await new Promise((resolve, reject) => {
      const leitor = new FileReader()
      leitor.onload = () => resolve(leitor.result)
      leitor.onerror = reject
      leitor.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

/** PNGs dos gráficos do relatório; um gráfico que falhar vira `null` e o arquivo sai sem ele. */
export async function gerarImagensGraficos(resumo) {
  const serie = resumo?.serieMensal ?? []
  if (!serie.length) return { fluxo: null, saldoMes: null, saldoAcumulado: null }
  const tentar = (svg) => svgParaPng(svg).catch(() => null)
  const [fluxo, saldoMes, saldoAcumulado] = await Promise.all([
    tentar(svgReceitasDespesas(serie, { mesesDestaque: resumo.periodo?.meses })),
    tentar(svgEvolucaoSaldo(serie, { campo: 'saldo' })),
    tentar(svgEvolucaoSaldo(serie, { campo: 'saldoAcumulado' })),
  ])
  return { fluxo, saldoMes, saldoAcumulado }
}
