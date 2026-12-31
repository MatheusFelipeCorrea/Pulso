// Abre o protótipo do redesign no navegador. Uso: node Documentacao/05-Prototipos/Redesign/abrir.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), 'telas');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
const porta = Number(process.env.PORTA) || 5790;

const servidor = createServer(async (req, res) => {
  try {
    const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const arquivo = normalize(join(raiz, caminho === '/' ? 'index.html' : caminho));
    if (!arquivo.startsWith(raiz + sep)) throw new Error('fora da pasta');
    const corpo = await readFile(arquivo);
    res.writeHead(200, { 'Content-Type': tipos[extname(arquivo)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(corpo);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não achei essa tela.');
  }
});

servidor.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `A porta ${porta} já está em uso. Tente: PORTA=5791 node abrir.mjs` : e.message);
  process.exit(1);
});

servidor.listen(porta, '127.0.0.1', () => {
  const url = `http://localhost:${porta}/`;
  console.log(`Protótipo do Pulso em ${url}  (Ctrl+C para fechar)`);
  if (process.env.SEM_ABRIR) return;
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
