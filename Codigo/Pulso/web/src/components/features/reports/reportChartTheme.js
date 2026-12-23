import { useTheme } from '@/design-system/hooks/useTheme.js'

const PALETTES = {
  light: {
    tick: '#71717A',
    grid: '#E4E4E7',
    cursor: 'rgba(124, 58, 237, 0.08)',
    income: '#16A34A',
    expense: '#DC2626',
    balance: '#7C3AED',
    negative: '#DC2626',
    zero: '#A1A1AA',
    dotStroke: '#FFFFFF',
  },
  dark: {
    tick: '#D4D4D8',
    grid: '#3F3F46',
    cursor: 'rgba(167, 139, 250, 0.12)',
    income: '#34D399',
    expense: '#F87171',
    balance: '#A78BFA',
    negative: '#F87171',
    zero: '#71717A',
    dotStroke: '#18181B',
  },
}

export function useReportChartPalette() {
  const { theme } = useTheme()
  return PALETTES[theme === 'dark' ? 'dark' : 'light']
}

/** Props comuns do `<Tooltip>` do Recharts com o conteúdo customizado (estilo padrão do Pulso). */
export const CHART_TOOLTIP_PROPS = {
  wrapperStyle: { outline: 'none', zIndex: 2 },
  contentStyle: { background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 },
}
