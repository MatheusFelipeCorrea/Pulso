import { CENAS } from './cenas/catalogo.js'

const PADRAO = 'farol'
const arquivos = import.meta.glob(['./cenas/*.js', '!./cenas/catalogo.js'], { import: 'default' })
const prontas = new Map()

export const cenaPronta = (id) => prontas.get(id)

export const buscarCena = async (id) => {
  if (prontas.has(id)) return prontas.get(id)
  const abrir = arquivos[`./cenas/${id}.js`] ?? arquivos[`./cenas/${PADRAO}.js`]
  const cena = await abrir()
  prontas.set(id, cena)
  return cena
}

const limpar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const VAZIAS = /^(das|dos|pra|para|com|uma|novo|nova|meu|minha|sao|santo|santa|rio|dia)$/

const pontos = (palavra, termos) => {
  if (termos.includes(palavra)) return 3
  const parecida = termos.some((t) => t.length > 3 && (t.startsWith(palavra) || palavra.startsWith(t)))
  return palavra.length > 3 && parecida ? 1 : 0
}

/**
 * Cena que mais combina com um nome ("Viagem para o Chile" → andes).
 * @returns {string|null} id da cena, ou null quando nada combina
 */
export const escolherCena = (nome, grupos) => {
  const texto = limpar(nome)
  if (/rio de jan/.test(texto) && (!grupos || grupos.includes('br'))) return 'cristo'
  const palavras = texto.split(/[^a-z0-9]+/).filter((p) => (p.length > 2 && !VAZIAS.test(p)) || p === 'tv' || p === 'pc')
  let melhor = null
  let maior = 0
  for (const cena of CENAS) {
    if (grupos && !grupos.includes(cena.grupo)) continue
    const termos = limpar(`${cena.nome} ${cena.busca}`).split(/[^a-z0-9]+/)
    const total = palavras.reduce((soma, p) => soma + pontos(p, termos), 0)
    if (total > maior) {
      maior = total
      melhor = cena.id
    }
  }
  return melhor
}
