/** Dispara o download de um Blob no navegador. */
export function baixarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Em celulares e arquivos grandes o navegador pode demorar a ler o blob: revoga só depois de 1 min.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
