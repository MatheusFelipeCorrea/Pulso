import {
  CalendarDays,
  ChartColumn,
  GraduationCap,
  Landmark,
  MessageCircle,
  PiggyBank,
  Receipt,
  Target,
  TrendingDown,
  Utensils,
  Wallet,
} from 'lucide-react'

const ICONE_POR_ATALHO = {
  saldo: Wallet,
  'gastos-mes': CalendarDays,
  'maior-categoria': TrendingDown,
  'lancar-gasto': Receipt,
  orcamento: ChartColumn,
  metas: Target,
  beneficios: Utensils,
  dividas: Landmark,
  simular: PiggyBank,
  conteudos: GraduationCap,
}

const DETALHE_POR_ATALHO = {
  saldo: 'Quanto você tem agora',
  'gastos-mes': 'Total e ritmo do mês',
  'maior-categoria': 'Onde o dinheiro mais saiu',
  'lancar-gasto': 'Prévia antes de gravar',
  orcamento: 'Como está o orçamento',
  metas: 'Progresso das suas metas',
  beneficios: 'VA, VR e VT',
  dividas: 'Quem deve e o que falta',
  simular: 'Se a compra cabe no mês',
  conteudos: 'Só quando você pedir',
}

/** Atalhos escolhidos pelo servidor conforme o perfil do usuário (RF-221). Clicar envia a pergunta. */
export function ChatShortcuts({ atalhos = [], onEscolher, disabled = false }) {
  if (!atalhos.length) return null
  return (
    <ul className="chat-shortcuts" aria-label="Atalhos">
      {atalhos.map((atalho) => {
        const Icone = ICONE_POR_ATALHO[atalho.id] ?? MessageCircle
        const detalhe = DETALHE_POR_ATALHO[atalho.id]
        return (
          <li key={atalho.id}>
            <button
              type="button"
              className="chat-shortcuts__chip"
              aria-label={atalho.rotulo}
              onClick={() => onEscolher(atalho)}
              disabled={disabled}
            >
              <span className="chat-shortcuts__icon" aria-hidden>
                <Icone size={20} />
              </span>
              <span className="chat-shortcuts__copy">
                <span className="chat-shortcuts__label">{atalho.rotulo}</span>
                {detalhe ? <span className="chat-shortcuts__hint">{detalhe}</span> : null}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
