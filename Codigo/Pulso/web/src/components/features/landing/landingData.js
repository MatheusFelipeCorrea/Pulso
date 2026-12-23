import {
  // Brain — PULSO-TASK-222 (PRD-07): usado pelo destaque "IA Inteligente", comentado.
  CalendarDays,
  Gamepad2,
  LayoutGrid,
  MessageCircle,
  Plane,
  Sparkles,
  Target,
  Users,
  Wallet,
} from 'lucide-react'

// PULSO-TASK-222 (PRD-07): não há seções de preços nem de roadmap; os itens apontavam
// para o CTA (#precos) e para o rodapé (#roadmap).
export const NAV_LINKS = [
  { id: 'funcionalidades', label: 'Funcionalidades' },
  { id: 'para-quem', label: 'Para quem' },
  { id: 'diferenciais', label: 'Diferenciais' },
  // { id: 'precos', label: 'Preços' },
  // { id: 'roadmap', label: 'Roadmap' },
]

export const HIGHLIGHTS = [
  // PULSO-TASK-222 (PRD-07): insights de IA ainda não estão disponíveis no app.
  // {
  //   icon: Brain,
  //   title: 'IA Inteligente',
  //   description: 'Insights personalizados',
  // },
  {
    icon: Wallet,
    title: 'Benefícios separados',
    description: 'VA, VR e VT fora do saldo real',
  },
  {
    icon: Sparkles,
    title: '100% Gratuito',
    description: 'Sem pegadinhas',
  },
  {
    icon: Target,
    title: 'Seus dados seguros',
    description: 'Privacidade em primeiro lugar',
  },
  {
    icon: Users,
    title: 'Feito para você',
    description: 'Estagiários, CLT, PJ, pessoa física e mais',
  },
]

export const FEATURES = [
  {
    icon: LayoutGrid,
    title: 'Dashboard',
    description: 'Visão em tempo real das suas finanças, receitas, despesas e saldo.',
    tone: 'purple',
    // PULSO-TASK-222 (PRD-07): o Dashboard já está disponível.
    // badge: 'Em breve',
  },
  {
    icon: Target,
    title: 'Metas',
    description: 'Defina objetivos e acompanhe o progresso mês a mês.',
    tone: 'green',
  },
  {
    icon: Plane,
    title: 'Viagens',
    description: 'Planeje viagens com câmbio, orçamento e metas dedicadas.',
    tone: 'blue',
  },
  {
    icon: Sparkles,
    title: 'IA Insights',
    description: 'Alertas automáticos sobre seus gastos — como o maior gasto do mês.',
    tone: 'violet',
    // PULSO-TASK-222 (PRD-07): não há tela de insights no app (rota /insights inexistente).
    // badge: 'Beta',
    badge: 'Em breve',
  },
  {
    icon: MessageCircle,
    title: 'Chatbot',
    description: 'Tire dúvidas sobre suas finanças em linguagem natural.',
    tone: 'pink',
    badge: 'Em breve',
  },
  {
    icon: Gamepad2,
    title: 'Gamificação',
    description: 'Sequências e conquistas para manter o hábito financeiro.',
    tone: 'orange',
    // PULSO-TASK-222 (PRD-07): ainda não disponível no app (rota /achievements inexistente).
    badge: 'Em breve',
  },
  {
    icon: Users,
    title: 'Grupos',
    description: 'Metas compartilhadas com amigos, família ou colegas.',
    tone: 'teal',
  },
  {
    icon: CalendarDays,
    title: 'Calendário',
    description: 'Vencimentos, lembretes e compromissos financeiros.',
    tone: 'indigo',
  },
]

export const AUDIENCE = [
  {
    title: 'Estagiários',
    tag: 'Primeiro salário',
    description:
      'Separe benefícios (VA, VR, VT) do dinheiro real e entenda quanto sobra de verdade no mês.',
    tone: 'purple',
    icon: 'graduation',
  },
  {
    title: 'CLT',
    tag: 'Carteira assinada',
    description:
      'Acompanhe salário líquido, descontos e benefícios com clareza do que entra e do que sai.',
    tone: 'green',
    icon: 'briefcase',
  },
  {
    title: 'PJ & Freelancers',
    tag: 'Renda variável',
    description:
      'Organize honorários, impostos e reservas — saiba quanto guardar e quanto pode usar.',
    tone: 'orange',
    icon: 'laptop',
  },
  {
    title: 'Pessoa Física',
    tag: 'Finanças pessoais',
    description:
      'Controle gastos, metas e orçamento no dia a dia, com ou sem vínculo de trabalho fixo.',
    tone: 'blue',
    icon: 'user',
  },
]

// PULSO-TASK-222 (PRD-07): itens sem funcionalidade disponível ficaram comentados.
export const BENEFITS = [
  'Separa dinheiro real de benefícios (VA, VR, VT)',
  // 'IA que entende o contexto de estagiário e CLT',
  'Planejamento de viagens com moedas e metas',
  // 'Gamificação para manter o hábito financeiro',
  // 'Dark mode lindo (você está vendo!)',
  'Modo claro e escuro',
  'Integração com Google Calendar',
  // 'Relatórios e insights automáticos',
  'Orçamento mensal, grupos e divisão de despesas',
  '100% gratuito, sem cartão de crédito',
]

// PULSO-TASK-222 (PRD-07): depoimentos fictícios — a seção foi retirada da homepage
// (`LandingPage`); mantidos aqui apenas como referência até haver depoimentos reais.
export const TESTIMONIALS = [
  {
    name: 'Juliana Silva',
    role: 'Estagiária',
    quote:
      'Finalmente consigo separar o que é benefício do que é meu dinheiro. O controle de VT salvou meu mês!',
    initials: 'JS',
    tone: 'purple',
  },
  {
    name: 'Ricardo Mendes',
    role: 'CLT',
    quote:
      'Uso todo dia para saber quanto posso gastar sem estourar o orçamento. Simples e direto ao ponto.',
    initials: 'RM',
    tone: 'green',
  },
  {
    name: 'Camila Oliveira',
    role: 'Freelancer',
    quote:
      'Com renda variável, o Pulso me ajuda a reservar para impostos e ainda sobra para lazer.',
    initials: 'CO',
    tone: 'orange',
  },
]

export const FOOTER_LINKS = {
  navegacao: [
    { label: 'Funcionalidades', href: '#funcionalidades' },
    { label: 'Para quem', href: '#para-quem' },
    // PULSO-TASK-222 (PRD-07): sem seções de preços e roadmap.
    // { label: 'Preços', href: '#precos' },
    // { label: 'Roadmap', href: '#roadmap' },
    { label: 'Diferenciais', href: '#diferenciais' },
  ],
  recursos: [
    { label: 'Documentação', to: '/design-system' },
    { label: 'Termos de uso', to: '/termos' },
    { label: 'Privacidade', to: '/privacidade' },
  ],
  // PULSO-TASK-222 (PRD-07): links genéricos (homes do GitHub/Instagram/LinkedIn), não perfis do Pulso.
  // Coluna "Comunidade" fica oculta enquanto a lista estiver vazia.
  // comunidade: [
  //   { label: 'GitHub', href: 'https://github.com', external: true },
  //   { label: 'Instagram', href: 'https://instagram.com', external: true },
  //   { label: 'LinkedIn', href: 'https://linkedin.com', external: true },
  // ],
  comunidade: [],
}

// PULSO-TASK-220 (PRD-05): `public/downloads/` não existe e o IPA contraria a D-012
// (iOS depende de conta Apple Developer/TestFlight). Lista antiga mantida comentada:
// export const APP_DOWNLOADS = [
//   {
//     id: 'android',
//     label: 'Android',
//     hint: 'Arquivo .apk',
//     href: '/downloads/pulso-android.apk',
//     filename: 'pulso-android.apk',
//   },
//   {
//     id: 'ios',
//     label: 'iOS',
//     hint: 'Arquivo .ipa',
//     href: '/downloads/pulso-ios.ipa',
//     filename: 'pulso-ios.ipa',
//   },
// ]

function isPublishedApkUrl(value) {
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Download direto do APK Android (RF-203). O botão só aparece quando o APK publicado
 * é informado em `VITE_ANDROID_APK_URL` (caminho em `public/` ou URL http(s)).
 */
export function getAppDownloads(env = import.meta.env) {
  const href = String(env?.VITE_ANDROID_APK_URL ?? '').trim()
  if (!href || !isPublishedApkUrl(href)) return []

  const version = String(env?.VITE_ANDROID_APK_VERSION ?? '').trim()
  return [
    {
      id: 'android',
      label: 'Android',
      hint: version ? `Arquivo .apk · versão ${version}` : 'Arquivo .apk',
      href,
      filename: 'pulso-android.apk',
    },
  ]
}

export const APP_DOWNLOADS = getAppDownloads()
