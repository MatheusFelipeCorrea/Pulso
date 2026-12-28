/**
 * Markdown seguro do assistente: só negrito, itálico, código, listas e quebras de linha.
 * O texto vira nós React (nunca HTML), então marcação crua da IA ou do usuário não vira script.
 */

const MARCAS = [
  { tipo: 'codigo', regex: /`([^`\n]+)`/ },
  { tipo: 'negrito', regex: /\*\*([^*\n]+)\*\*/ },
  { tipo: 'negrito', regex: /__([^_\n]+)__/ },
  // Marcas simples só valem nas bordas de palavra: `PAG*Jose` e `conta_luz_casa` ficam literais.
  { tipo: 'negrito', regex: /(?<![\p{L}\p{N}_*])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?![\p{L}\p{N}_*])/u },
  { tipo: 'italico', regex: /(?<![\p{L}\p{N}_])_([^_\s](?:[^_\n]*[^_\s])?)_(?![\p{L}\p{N}_])/u },
]

function primeiraMarca(texto) {
  let melhor = null
  for (const marca of MARCAS) {
    const match = marca.regex.exec(texto)
    if (!match) continue
    if (!melhor || match.index < melhor.index) {
      melhor = { tipo: marca.tipo, index: match.index, tamanho: match[0].length, conteudo: match[1] }
    }
  }
  return melhor
}

function renderInline(texto, chave) {
  const nos = []
  let resto = String(texto ?? '')
  let i = 0

  while (resto) {
    const marca = primeiraMarca(resto)
    if (!marca) {
      nos.push(resto)
      break
    }
    if (marca.index > 0) nos.push(resto.slice(0, marca.index))
    const filhos = renderInline(marca.conteudo, `${chave}-${i}`)
    if (marca.tipo === 'negrito') nos.push(<strong key={`${chave}-b-${i}`}>{filhos}</strong>)
    else if (marca.tipo === 'italico') nos.push(<em key={`${chave}-i-${i}`}>{filhos}</em>)
    else nos.push(<code key={`${chave}-c-${i}`}>{marca.conteudo}</code>)
    resto = resto.slice(marca.index + marca.tamanho)
    i += 1
  }

  return nos
}

const itemDeLista = (linha) => {
  const marca = linha.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/)
  return marca ? marca[1] : null
}

/** Converte o texto da mensagem em blocos React. */
export function renderizarMarkdown(texto) {
  const linhas = String(texto ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
  const blocos = []
  let lista = null
  let paragrafo = []

  const fecharParagrafo = () => {
    if (!paragrafo.length) return
    const chave = `p-${blocos.length}`
    blocos.push(
      <p key={chave} className="chat-md__p">
        {paragrafo.map((linha, indice) => (
          <span key={`${chave}-${indice}`}>
            {indice > 0 ? <br /> : null}
            {renderInline(linha, `${chave}-${indice}`)}
          </span>
        ))}
      </p>
    )
    paragrafo = []
  }

  const fecharLista = () => {
    if (!lista) return
    const chave = `l-${blocos.length}`
    const Tag = lista.ordenada ? 'ol' : 'ul'
    blocos.push(
      <Tag key={chave} className="chat-md__list" start={lista.ordenada ? lista.inicio : undefined}>
        {lista.itens.map((item, indice) => (
          <li key={`${chave}-${indice}`}>{renderInline(item, `${chave}-${indice}`)}</li>
        ))}
      </Tag>
    )
    lista = null
  }

  for (const linha of linhas) {
    const item = itemDeLista(linha)
    if (item) {
      fecharParagrafo()
      const numero = linha.match(/^\s*(\d+)\.\s+/)
      const ordenada = Boolean(numero)
      if (!lista || lista.ordenada !== ordenada) {
        fecharLista()
        lista = { ordenada, inicio: ordenada ? Number(numero[1]) : undefined, itens: [] }
      }
      lista.itens.push(item)
      continue
    }

    fecharLista()
    if (!linha.trim()) {
      fecharParagrafo()
      continue
    }

    const titulo = linha.match(/^\s{0,3}#{1,3}\s+(.+)$/)
    paragrafo.push(titulo ? `**${titulo[1]}**` : linha)
  }

  fecharLista()
  fecharParagrafo()
  return blocos
}
