import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

/**
 * Quem compartilha o link (WhatsApp, redes) só aceita imagem com endereço completo.
 * Na Vercel o domínio de produção já vem pronto; fora dela, use VITE_SITE_URL.
 */
export const enderecoCompleto = (env = process.env) => {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL
  return (env.VITE_SITE_URL || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '')
}

const compartilhar = (mode) => ({
  name: 'pulso-compartilhar',
  transformIndexHtml(html) {
    const site = enderecoCompleto({ ...process.env, ...loadEnv(mode, process.cwd(), 'VITE_SITE_URL') })
    if (!site) return html
    return html
      .replace('content="/brand/compartilhar.png"', `content="${site}/brand/compartilhar.png"`)
      .replace('</title>', `</title>\n    <meta property="og:url" content="${site}/" />`)
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), compartilhar(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Sem isto cada ícone e cada função de data vira um arquivo: dezenas de pedidos para abrir uma tela
        codeSplitting: {
          groups: [
            { name: 'icones', test: /node_modules[\\/]lucide-react/ },
            { name: 'datas', test: /node_modules[\\/]date-fns/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}', 'tests/**/*.spec.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: [
        'src/utils/**',
        'src/services/**',
        'src/store/**',
        'src/schemas/**',
        'src/hooks/**',
        'src/design-system/utils/**',
      ],
      exclude: [
        '**/*.styles.jsx',
        '**/index.js',
        'src/main.jsx',
        'src/utils/reminderCategories.jsx',
        'src/services/viagemService.js',
        'src/services/moedaService.js',
        'src/services/syncService.js',
        'src/services/purchasePlanningService.js',
        'src/services/expenseSplitService.js',
        'src/hooks/useUserSync.js',
        'src/store/hooks.js',
      ],
      thresholds: {
        lines: 68,
        statements: 65,
        functions: 62,
        branches: 57,
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3333',
        changeOrigin: true,
        ws: true,
      },
    },
  },
}))
