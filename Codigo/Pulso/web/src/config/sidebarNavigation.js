import {
  ArrowLeftRight,
  BarChart3,
  Bus,
  CalendarDays,
  Flag,
  Handshake,
  Landmark,
  LayoutGrid,
  PieChart,
  Plane,
  ShoppingCart,
  Sparkles,
  Split,
  Target,
  Users,
  Wallet,
} from 'lucide-react'

/**
 * Menu por assunto: fonte única do computador, do celular e da busca.
 * `cor` é uma cor de módulo; `curto` monta o resumo embaixo do nome do grupo.
 * Módulos que ainda não existem (Casa, Veículos, Mercado…) entram aqui quando ficarem prontos.
 */
export const SIDEBAR_NAV = [
  { id: 'dashboard', label: 'Início', path: '/dashboard', icon: LayoutGrid, cor: 'roxo' },
  { id: 'transacoes', label: 'Transações', path: '/transactions', icon: ArrowLeftRight, cor: 'azul' },
  { id: 'calendario', label: 'Calendário', path: '/calendar', icon: CalendarDays, cor: 'rosa' },
  {
    id: 'dinheiro',
    label: 'Meu dinheiro',
    icon: Wallet,
    cor: 'verde',
    children: [
      { id: 'vale-transporte', label: 'Vale Transporte', curto: 'vale', path: '/transport-voucher', icon: Bus },
      { id: 'orcamento', label: 'Orçamento', curto: 'limites', path: '/budget', icon: PieChart },
      { id: 'relatorios', label: 'Relatórios', curto: 'relatórios', path: '/reports', icon: BarChart3 },
      { id: 'insights', label: 'Insights', curto: 'insights', path: '/insights', icon: Sparkles },
    ],
  },
  {
    id: 'planos',
    label: 'Meus planos',
    icon: Target,
    cor: 'laranja',
    children: [
      { id: 'metas', label: 'Metas', curto: 'metas', path: '/goals', icon: Flag },
      { id: 'compra', label: 'Planejar compra', curto: 'compras', path: '/purchase-planning', icon: ShoppingCart },
      { id: 'viagens', label: 'Viagens', curto: 'viagens', path: '/trips', icon: Plane },
    ],
  },
  {
    id: 'pessoas',
    label: 'Com outras pessoas',
    icon: Handshake,
    cor: 'ciano',
    children: [
      { id: 'divisao', label: 'Dividir despesas', curto: 'dividir', path: '/expense-split', icon: Split },
      { id: 'dividas', label: 'Dívidas', curto: 'dívidas', path: '/debts', icon: Landmark },
      { id: 'grupos', label: 'Grupos', curto: 'grupos', path: '/groups', icon: Users },
    ],
  },
]
