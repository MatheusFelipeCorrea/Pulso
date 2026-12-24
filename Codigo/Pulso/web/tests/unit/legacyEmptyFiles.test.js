import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// PULSO-TASK-229 (TST-04): os placeholders de 0 bytes de chatbot, insights e demais módulos
// ainda não implementados continuam no repositório de propósito; este teste cobre só os módulos limpos.
// O Vitest roda a partir de Codigo/Pulso/web.
const SRC = resolve('src')

const listarArquivos = (dir) =>
  !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const caminho = join(dir, entry.name)
    return entry.isDirectory() ? listarArquivos(caminho) : [caminho]
  })

const vazios = (arquivos) =>
  arquivos.filter((arquivo) => statSync(arquivo).size === 0).map((arquivo) => relative(SRC, arquivo))

describe('arquivos vazios legados (PULSO-TASK-229)', () => {
  it.each(['transactions', 'goals', 'trips', 'reminders', 'groups', 'reports', 'gamification', 'insights', 'chatbot'])(
    'components/features/%s não tem arquivos de 0 bytes',
    (modulo) => {
      expect(vazios(listarArquivos(join(SRC, 'components/features', modulo)))).toEqual([])
    }
  )

  it('páginas, hooks, slices, schemas e services desses módulos não têm arquivos de 0 bytes', () => {
    const legados = [
      'pages/Transactions.jsx',
      'pages/Goals.jsx',
      'pages/Trips.jsx',
      'pages/TripDetail.jsx',
      'pages/Reminders.jsx',
      'pages/Groups.jsx',
      'pages/GroupDetail.jsx',
      'pages/Reports.jsx',
      'pages/ReportsPage.jsx',
      'pages/InsightsPage.jsx',
      'hooks/useInsights.js',
      'services/insightService.js',
      'hooks/useChatbot.js',
      'services/chatbotService.js',
      'pages/Achievements.jsx',
      'pages/AchievementsPage.jsx',
      'hooks/useGamification.js',
      'hooks/useReports.js',
      'services/reportService.js',
      'hooks/useTransactions.js',
      'hooks/useGoals.js',
      'hooks/useTrips.js',
      'hooks/useReminders.js',
      'hooks/useCurrency.js',
      'store/slices/transactionSlice.js',
      'store/slices/goalSlice.js',
      'store/slices/tripSlice.js',
      'store/slices/reminderSlice.js',
      'schemas/transactionSchemas.js',
      'schemas/goalSchemas.js',
      'schemas/tripSchemas.js',
      'schemas/reminderSchemas.js',
      'services/goalService.js',
      'services/tripService.js',
      'services/currencyService.js',
    ]
    const existentes = ['pages', 'hooks', 'store/slices', 'schemas', 'services'].flatMap((dir) =>
      listarArquivos(join(SRC, dir))
    )

    expect(vazios(existentes).filter((arquivo) => legados.includes(arquivo.replaceAll('\\', '/')))).toEqual([])
  })
})
