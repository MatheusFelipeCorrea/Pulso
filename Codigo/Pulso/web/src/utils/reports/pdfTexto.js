/** Pontos de código além do Latin-1 que a codificação WinAnsi (Helvetica padrão do PDF) desenha. */
const WINANSI_EXTRAS = new Set([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'].map((c) => c.codePointAt(0)))

/**
 * A Helvetica padrão (WinAnsi) não tem o sinal de menos U+2212 nem emojis/símbolos: sem tratar,
 * o react-pdf trunca o código para 1 byte e imprime lixo ("🍕" vira "<U"). Trocamos o que tem
 * equivalente em ASCII e descartamos o que a fonte não consegue desenhar.
 */
export const pdfTexto = (texto) =>
  [
    ...String(texto ?? '')
      .replaceAll('\u2212', '-')
      .replaceAll('\u2192', '->'),
  ]
    .filter((c) => {
      const codigo = c.codePointAt(0)
      return c === '\n' || (codigo >= 0x20 && codigo !== 0x7f && (codigo <= 0xff || WINANSI_EXTRAS.has(codigo)))
    })
    .join('')

const LIMITE_PALAVRA = 18
const TAMANHO_PEDACO = 12

/**
 * Callback de hifenização do react-pdf. Sem pontos de quebra, uma palavra sem espaço maior que a
 * coluna (URL, código, "aaaa…") vaza da célula da tabela; partimos só essas em pedaços fixos e
 * deixamos as palavras comuns inteiras (a hifenização padrão da lib é a do inglês).
 */
export const partirPalavraLonga = (palavra) => {
  const caracteres = [...String(palavra ?? '')]
  if (caracteres.length <= LIMITE_PALAVRA) return [String(palavra ?? '')]
  const pedacos = []
  for (let i = 0; i < caracteres.length; i += TAMANHO_PEDACO) {
    pedacos.push(caracteres.slice(i, i + TAMANHO_PEDACO).join(''))
  }
  return pedacos
}
