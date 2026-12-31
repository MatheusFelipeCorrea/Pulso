import {
  Bell,
  CircleHelp,
  FolderDown,
  Gamepad2,
  LayoutGrid,
  Lock,
  Palette,
  Plug,
  UserRound,
  Wallet,
} from 'lucide-react'
import { AjudaSection } from './AjudaSection.jsx'
import { AparenciaSection } from './AparenciaSection.jsx'
import { DadosSection } from './DadosSection.jsx'
import { GamificacaoSection } from './GamificacaoSection.jsx'
import { IntegracoesSection } from './IntegracoesSection.jsx'
import { ModulosSection } from './ModulosSection.jsx'
import { NotificacoesSection } from './NotificacoesSection.jsx'
import { ReceitasSection } from './ReceitasSection.jsx'
import { SegurancaSection } from './SegurancaSection.jsx'

export const GRUPOS = ['Você', 'Seu dinheiro', 'O app']

/** Um cartão por assunto. `busca` guarda outras palavras que levam até ele; `para` manda para outra tela. */
export const SECOES = [
  {
    id: 'perfil',
    grupo: 'Você',
    titulo: 'Seu perfil',
    resumo: 'Nome, foto e como você trabalha',
    busca: 'telefone email modo de uso clt pj estagiario',
    icone: UserRound,
    cor: 'roxo',
    para: '/profile',
  },
  {
    id: 'seguranca',
    grupo: 'Você',
    titulo: 'Segurança',
    resumo: 'Senha e onde sua conta tá aberta',
    busca: 'sessoes aparelhos google login sair',
    icone: Lock,
    cor: 'verde',
    Conteudo: SegurancaSection,
  },
  {
    id: 'notificacoes',
    grupo: 'Você',
    titulo: 'Avisos',
    resumo: 'O que eu te conto e o que não',
    busca: 'notificacoes sino alerta lembrete',
    icone: Bell,
    cor: 'rosa',
    Conteudo: NotificacoesSection,
  },
  {
    id: 'receitas',
    grupo: 'Seu dinheiro',
    titulo: 'Dinheiro que entra',
    resumo: 'Salário, vales e valor da passagem',
    busca: 'receitas beneficios bolsa va vr vt vale transporte',
    icone: Wallet,
    cor: 'verde',
    Conteudo: ReceitasSection,
  },
  {
    id: 'dados',
    grupo: 'Seu dinheiro',
    titulo: 'Seus dados',
    resumo: 'Baixar tudo ou excluir a conta',
    busca: 'exportar copia apagar json privacidade',
    icone: FolderDown,
    cor: 'azul',
    Conteudo: DadosSection,
  },
  {
    id: 'modulos',
    grupo: 'O app',
    titulo: 'O que você usa',
    resumo: 'Escolhe o que aparece no menu',
    busca: 'modulos menu esconder viagens grupos metas',
    icone: LayoutGrid,
    cor: 'laranja',
    Conteudo: ModulosSection,
  },
  {
    id: 'aparencia',
    grupo: 'O app',
    titulo: 'Aparência',
    resumo: 'Claro, escuro e valores escondidos',
    busca: 'tema modo noturno ocultar olho',
    icone: Palette,
    cor: 'indigo',
    Conteudo: AparenciaSection,
  },
  {
    id: 'gamificacao',
    grupo: 'O app',
    titulo: 'Jogo',
    resumo: 'Sequência, conquistas e ranking',
    busca: 'gamificacao xp elo streak',
    icone: Gamepad2,
    cor: 'laranja',
    Conteudo: GamificacaoSection,
  },
  {
    id: 'integracoes',
    grupo: 'O app',
    titulo: 'Conectado com',
    resumo: 'Google Agenda e login do Google',
    busca: 'integracoes calendario',
    icone: Plug,
    cor: 'ciano',
    Conteudo: IntegracoesSection,
  },
  {
    id: 'ajuda',
    grupo: 'O app',
    titulo: 'Ajuda',
    resumo: 'Fala com a gente, termos e privacidade',
    busca: 'suporte contato email sobre documentos',
    icone: CircleHelp,
    cor: 'rosa',
    Conteudo: AjudaSection,
  },
]

const limpar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Todo pedaço digitado precisa aparecer no nome, no resumo ou nas outras palavras. */
export function buscarSecoes(texto) {
  const partes = limpar(texto).split(/\s+/).filter(Boolean)
  return SECOES.filter((s) => {
    const onde = limpar(`${s.titulo} ${s.resumo} ${s.busca}`)
    return partes.every((p) => onde.includes(p))
  })
}
