import {
  CalendarDays,
  ChartColumn,
  GraduationCap,
  Landmark,
  MessageCircle,
  Receipt,
  ShoppingCart,
  Target,
  TrendingDown,
  Utensils,
  Wallet,
} from 'lucide-react'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'

const ATALHOS = {
  saldo: [Wallet, 'verde'],
  'gastos-mes': [CalendarDays, 'azul'],
  'maior-categoria': [TrendingDown, 'laranja'],
  'lancar-gasto': [Receipt, 'rosa'],
  orcamento: [ChartColumn, 'laranja'],
  metas: [Target, 'roxo'],
  beneficios: [Utensils, 'verde'],
  dividas: [Landmark, 'ciano'],
  simular: [ShoppingCart, 'indigo'],
  conteudos: [GraduationCap, 'azul'],
}

/** Perguntas prontas, escolhidas pelo servidor conforme a pessoa (RF-221). Clicar envia. */
export function ChatShortcuts({ atalhos = [], onEscolher, disabled = false }) {
  if (!atalhos.length) return null
  return (
    <ul className="chat-atalhos" aria-label="Atalhos">
      {atalhos.map((atalho) => {
        const [Icone, cor] = ATALHOS[atalho.id] ?? [MessageCircle, 'roxo']
        return (
          <li key={atalho.id}>
            <button type="button" onClick={() => onEscolher(atalho)} disabled={disabled}>
              <Tile cor={cor}>
                <Icone size={19} />
              </Tile>
              {atalho.rotulo}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
