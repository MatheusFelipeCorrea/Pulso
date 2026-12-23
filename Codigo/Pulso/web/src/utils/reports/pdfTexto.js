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
