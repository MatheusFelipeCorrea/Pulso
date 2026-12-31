import {
  Banknote,
  Bus,
  CalendarDays,
  ChartColumn,
  ChartPie,
  Compass,
  CreditCard,
  Flag,
  Handshake,
  HandCoins,
  House,
  Landmark,
  LayoutGrid,
  MessageCircle,
  Music,
  Plane,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Split,
  Star,
  Sun,
  Trophy,
  Users,
  Utensils,
  Wifi,
} from 'lucide-react'

export const NAV_LINKS = [
  { id: 'funcionalidades', label: 'O que faz' },
  { id: 'para-quem', label: 'Pra quem é' },
  { id: 'diferenciais', label: 'Por que o Pulso' },
  { id: 'app', label: 'No celular' },
]

/** Um mês inventado, para arrastar no topo da página. O saldo de cada dia é o do relevo do vale. */
export const MES_DE_EXEMPLO = {
  saldos: [
    320, 306, 292, 278, 2164, 2150, 1486, 1472, 1458, 1134, 1120, 1106, 1542, 1528, 1514, 1500, 1306, 1292, 1278, 1264,
    1050, 1036, 1022, 1008, 854, 840, 826, 812, 798, 784, 770,
  ],
  eventos: [
    { dia: 1, nome: 'O mês começou', icone: CalendarDays, cor: 'indigo', valor: 0 },
    { dia: 5, nome: 'A bolsa caiu', icone: Banknote, cor: 'verde', valor: 1900 },
    { dia: 7, nome: 'Aluguel', icone: House, cor: 'roxo', valor: -650 },
    { dia: 10, nome: 'Fatura do cartão', icone: CreditCard, cor: 'rosa', valor: -310 },
    { dia: 13, nome: 'Freela de site', icone: Banknote, cor: 'verde', valor: 450 },
    { dia: 17, nome: 'Mercado do mês', icone: ShoppingCart, cor: 'laranja', valor: -180 },
    { dia: 21, nome: 'Guardou pra viagem', icone: Plane, cor: 'azul', valor: -200 },
    { dia: 25, nome: 'Show com a galera', icone: Music, cor: 'ambar', valor: -140 },
    { dia: 31, nome: 'Fechou o mês', icone: Trophy, cor: 'verde', valor: 0 },
  ],
}

export const VALES_DE_EXEMPLO = [
  { recurso: 'DINHEIRO', valor: 620, texto: 'Esse sim paga qualquer coisa' },
  { recurso: 'VR', valor: 380, texto: 'Só restaurante' },
  { recurso: 'VA', valor: 450, texto: 'Só mercado' },
  { recurso: 'VT', valor: 180, texto: 'Só passagem' },
]

const linha = (icone, cor, nome, apoio, valor, entrou) => ({ icone, cor, nome, apoio, valor, entrou })

/** Só o que já existe no Pulso. As telas de exemplo usam dados inventados. */
export const FEATURE_GROUPS = [
  { id: 'dia', nome: 'Dia a dia', icone: Sun, cor: 'roxo' },
  { id: 'plano', nome: 'Planejar', icone: Flag, cor: 'azul' },
  { id: 'gente', nome: 'Com os outros', icone: Users, cor: 'rosa' },
  { id: 'entender', nome: 'Entender', icone: Sparkles, cor: 'indigo' },
]

export const FEATURES = [
  {
    grupo: 'dia',
    title: 'Início',
    icon: LayoutGrid,
    cor: 'roxo',
    chamada: 'Abriu, entendeu',
    description: 'Quanto tem, quanto entrou, quanto saiu e pra onde foi. Sem caçar em cinco telas.',
    tela: {
      rotulo: 'Disponível no mês',
      numero: 'R$ 1.701,45',
      linhas: [
        linha(Utensils, 'laranja', 'Almoço', 'Hoje, Vale-Refeição', '− R$ 38,50'),
        linha(Banknote, 'verde', 'Freela de site', '12 de dezembro', '+ R$ 850,00', true),
      ],
    },
  },
  {
    grupo: 'dia',
    title: 'Orçamento',
    icon: ChartPie,
    cor: 'laranja',
    chamada: 'Avisa antes de estourar',
    description: 'Você põe um limite por categoria e o Pulso avisa quando tá chegando perto.',
    tela: {
      rotulo: 'Dezembro até agora',
      numero: 'R$ 1.240',
      barras: [
        { ...linha(Utensils, 'laranja', 'Alimentação', 'sobram R$ 190,54'), parte: 88 },
        { ...linha(Bus, 'azul', 'Transporte', 'sobram R$ 78,67'), parte: 83 },
        { ...linha(ShoppingBag, 'rosa', 'Compras', 'passou R$ 61,38'), parte: 100 },
      ],
    },
  },
  {
    grupo: 'dia',
    title: 'Calendário',
    icon: CalendarDays,
    cor: 'verde',
    chamada: 'Nada vence sem você saber',
    description: 'Contas, recebimentos e lembretes num lugar só, junto com o Google Agenda.',
    tela: {
      rotulo: 'A próxima é a internet',
      numero: 'Em 2 dias',
      linhas: [
        linha(Wifi, 'indigo', 'Internet', 'quarta, dia 30', 'R$ 99,90'),
        linha(House, 'laranja', 'Aluguel', 'quinta, dia 7', 'R$ 650,00'),
      ],
    },
  },
  {
    grupo: 'dia',
    title: 'Vale-Transporte',
    icon: Bus,
    cor: 'azul',
    chamada: 'Sabe quantas passagens tem',
    description: 'Anota cada uso com um toque e mostra quanto ainda dá pra andar.',
    tela: {
      rotulo: 'Seu cartão',
      numero: '12 passagens',
      linhas: [
        linha(Bus, 'azul', 'Ida e volta', 'Hoje, 2 passagens', '− R$ 10,60'),
        linha(Banknote, 'verde', 'Recarga', 'Dia 5', '+ R$ 220,00', true),
      ],
    },
  },
  {
    grupo: 'plano',
    title: 'Metas',
    icon: Flag,
    cor: 'azul',
    chamada: 'Seu plano ganha forma',
    description: 'Diz quanto custa e até quando. O Pulso mostra quanto guardar por mês pra chegar lá.',
    tela: {
      cena: 'andes',
      rotulo: 'Viagem pro Chile',
      numero: '43%',
      barras: [{ ...linha(Flag, 'azul', 'R$ 2.150 de R$ 5.000', 'R$ 407 por mês até julho'), parte: 43 }],
    },
  },
  {
    grupo: 'plano',
    title: 'Viagens',
    icon: Plane,
    cor: 'ciano',
    chamada: 'Da ideia até o embarque',
    description: 'Câmbio do dia, gastos previstos e a meta da viagem juntos.',
    tela: {
      cena: 'santorini',
      rotulo: '10 a 17 de julho',
      numero: '194 dias',
      linhas: [
        linha(Plane, 'ciano', 'Passagens', 'ida e volta', 'R$ 1.900'),
        linha(House, 'laranja', 'Hospedagem', '7 noites', 'R$ 1.450'),
      ],
    },
  },
  {
    grupo: 'plano',
    title: 'Planejar compra',
    icon: ShoppingCart,
    cor: 'laranja',
    chamada: 'Quer ou precisa?',
    description: 'Mostra em que mês cada coisa cabe, e se dá pra pagar à vista ou parcelar.',
    tela: {
      rotulo: 'Sua lista',
      numero: '3 desejos',
      linhas: [
        linha(ShoppingCart, 'verde', 'Fone de ouvido', 'Cabe esse mês', 'R$ 189'),
        linha(ShoppingCart, 'ambar', 'Bicicleta', 'Melhor esperar até abril', 'R$ 1.450'),
      ],
    },
  },
  {
    grupo: 'gente',
    title: 'Grupos',
    icon: Users,
    cor: 'rosa',
    chamada: 'Rolê sem climão',
    description: 'Meta e viagem compartilhadas, com conversa do lado. Cada um vê quanto já colocou.',
    tela: {
      cena: 'churrasco',
      rotulo: 'Churrasco do Rafa',
      numero: 'R$ 180',
      linhas: [
        linha(Users, 'rosa', 'Júlia', 'já colocou', 'R$ 80'),
        linha(Users, 'azul', 'Bruno', 'já colocou', 'R$ 60'),
      ],
    },
  },
  {
    grupo: 'gente',
    title: 'Dividir despesas',
    icon: Split,
    cor: 'roxo',
    chamada: 'A conta certa pra cada um',
    description: 'Racha igual ou do jeito de vocês, e mostra quem ainda falta.',
    tela: {
      rotulo: 'Pizza de sábado',
      numero: 'R$ 128,00',
      linhas: [
        linha(Handshake, 'verde', 'Rafa', 'já te pagou', 'R$ 32,00'),
        linha(HandCoins, 'ambar', 'Júlia', 'falta', 'R$ 32,00'),
      ],
    },
  },
  {
    grupo: 'gente',
    title: 'Dívidas',
    icon: Landmark,
    cor: 'verde',
    chamada: 'Quem deve pra quem',
    description: 'O que você deve, o que te devem e quando. Sem ficar na cabeça.',
    tela: {
      rotulo: 'Te devem',
      numero: 'R$ 360',
      linhas: [
        linha(HandCoins, 'verde', 'Júlia te paga', 'dia 5 de janeiro', 'R$ 180'),
        linha(HandCoins, 'vermelho', 'Você paga o Rafa', 'dia 10 de janeiro', 'R$ 150'),
      ],
    },
  },
  {
    grupo: 'entender',
    title: 'Relatórios',
    icon: ChartColumn,
    cor: 'ciano',
    chamada: 'O mês numa tela só',
    description: 'Compara os períodos, filtra o que quiser e leva em PDF ou planilha.',
    tela: {
      rotulo: 'Sobrou no semestre',
      numero: 'R$ 1.980',
      barras: [
        { ...linha(ChartColumn, 'verde', 'Entrou', 'R$ 12.400'), parte: 100 },
        { ...linha(ChartColumn, 'rosa', 'Saiu', 'R$ 10.420'), parte: 84 },
      ],
    },
  },
  {
    grupo: 'entender',
    title: 'Insights',
    icon: Sparkles,
    cor: 'indigo',
    chamada: 'Seu mês contado de outro jeito',
    description: 'O que ficou mais caro, como o mês deve fechar e o que dá pra ajustar.',
    tela: {
      rotulo: 'Nota do mês',
      numero: '78 de 100',
      linhas: [
        linha(Utensils, 'laranja', 'Delivery subiu', 'R$ 64 a mais que em novembro', null),
        linha(Star, 'verde', 'Dá pra guardar', 'R$ 120 sem apertar', null),
      ],
    },
  },
  {
    grupo: 'entender',
    title: 'Assistente',
    icon: MessageCircle,
    cor: 'rosa',
    chamada: 'Conta pro Pulsinho do seu jeito',
    description: 'Escreve como você fala. Ele entende e só anota depois que você confirma.',
    tela: {
      rotulo: '“gastei 45 no almoço no VR”',
      numero: 'R$ 45,00',
      linhas: [linha(Utensils, 'laranja', 'Almoço', 'Hoje, Vale-Refeição. Tá certo?', null)],
    },
  },
  {
    grupo: 'entender',
    title: 'Conquistas',
    icon: Trophy,
    cor: 'ambar',
    chamada: 'Cuidar de dinheiro sem ser chato',
    description: 'Sequência, quiz do dia, desafios e elos pra quem gosta de um incentivo.',
    tela: {
      rotulo: 'Sua sequência',
      numero: '13 dias',
      linhas: [
        linha(Trophy, 'ambar', 'Prata II', 'faltam 27 XP pra Prata I', null),
        linha(Compass, 'roxo', 'Quiz do dia', 'uma pergunta por dia', '+ 10 XP'),
      ],
    },
  },
]

export const AUDIENCE = [
  {
    title: 'Estagiário',
    cena: 'curso',
    cor: 'roxo',
    description: 'Bolsa é uma coisa, vale é outra. Você vê quanto sobra de dinheiro de verdade.',
  },
  {
    title: 'CLT',
    cena: 'saopaulo',
    cor: 'verde',
    description: 'Salário de um lado, vale do outro. Você vê quanto sobra de cada um, sem misturar.',
  },
  {
    title: 'PJ e freela',
    cena: 'mesa',
    cor: 'laranja',
    description: 'Cada mês cai um valor. Você guarda a parte do imposto numa meta e sabe com quanto dá pra contar.',
  },
  {
    title: 'Pessoa física',
    cena: 'casa',
    cor: 'azul',
    description: 'Contas, compras e planos da casa, com ou sem trabalho fixo.',
  },
]

export const BENEFITS = [
  {
    title: 'Senha do banco? Nunca',
    description: 'O Pulso não entra na sua conta e não mexe no seu dinheiro. Ele só sabe o que você conta ou importa.',
    icone: 'cadeado',
  },
  {
    title: 'É de graça',
    description: 'Não tem plano pago e a gente não pede cartão de crédito.',
    icone: 'presente',
  },
  {
    title: 'Seu histórico vem junto',
    description: 'Importa o extrato em PDF, OFX, CSV ou planilha, e confere antes de entrar.',
    icone: 'extrato',
  },
  {
    title: 'Claro ou escuro',
    description: 'Do jeito que descansa a sua vista, no computador e no celular.',
    icone: 'tema',
  },
]

export const FOOTER_LINKS = {
  navegacao: NAV_LINKS.map(({ id, label }) => ({ label, href: `#${id}` })),
  recursos: [
    { label: 'Termos de uso', to: '/termos' },
    { label: 'Privacidade', to: '/privacidade' },
  ],
  conta: [
    { label: 'Entrar', to: '/login' },
    { label: 'Criar conta', to: '/register' },
  ],
}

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
      hint: version ? `Arquivo .apk, versão ${version}` : 'Arquivo .apk',
      href,
      filename: 'pulso-android.apk',
    },
  ]
}

export const APP_DOWNLOADS = getAppDownloads()
