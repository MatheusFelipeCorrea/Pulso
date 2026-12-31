import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { createGzip } from 'node:zlib'

/** Entrega `dist` comprimido, como a hospedagem faz. Endereço que não é arquivo abre o site. */
const RAIZ = new URL('../dist', import.meta.url).pathname
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

createServer((req, res) => {
  const pedido = join(RAIZ, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)))
  const arquivo =
    pedido.startsWith(RAIZ) && existsSync(pedido) && statSync(pedido).isFile() ? pedido : join(RAIZ, 'index.html')
  const tipo = extname(arquivo)
  const texto = /\.(html|js|css|svg)$/.test(tipo)
  res.setHeader('content-type', TIPOS[tipo] ?? 'application/octet-stream')
  if (texto) res.setHeader('content-encoding', 'gzip')
  const leitura = createReadStream(arquivo)
  ;(texto ? leitura.pipe(createGzip()) : leitura).pipe(res)
}).listen(Number(process.argv[2] ?? 4173))
