import { Bell, CircleHelp, Database, Gamepad2, Palette, Plug, Wallet } from 'lucide-react'
import { ReceitasSection } from './ReceitasSection.jsx'
import { NotificacoesSection } from './NotificacoesSection.jsx'
import { AparenciaSection } from './AparenciaSection.jsx'
import { GamificacaoSection } from './GamificacaoSection.jsx'
import { IntegracoesSection } from './IntegracoesSection.jsx'
import { DadosSection } from './DadosSection.jsx'
import { AjudaSection } from './AjudaSection.jsx'

export const GRUPOS_DO_MENU = ['Conta', 'App', 'Suporte']

/** Menu de Configurações: cada assunto tem sua própria tela, com endereço próprio. */
export const SECOES = [
  { id: 'receitas', grupo: 'Conta', titulo: 'Receitas e benefícios', resumo: 'Salário, vales e passagem', icone: Wallet, cor: '#10b981', Conteudo: ReceitasSection },
  { id: 'notificacoes', grupo: 'App', titulo: 'Notificações', resumo: 'O que o Pulso avisa', icone: Bell, cor: '#f59e0b', Conteudo: NotificacoesSection },
  { id: 'aparencia', grupo: 'App', titulo: 'Aparência', resumo: 'Tema e valores na tela', icone: Palette, cor: '#8b5cf6', Conteudo: AparenciaSection },
  { id: 'gamificacao', grupo: 'App', titulo: 'Gamificação', resumo: 'Progresso e ranking', icone: Gamepad2, cor: '#ec4899', Conteudo: GamificacaoSection },
  { id: 'integracoes', grupo: 'Conta', titulo: 'Integrações', resumo: 'Google Agenda', icone: Plug, cor: '#3b82f6', Conteudo: IntegracoesSection },
  { id: 'dados', grupo: 'Conta', titulo: 'Meus dados', resumo: 'Baixar ou excluir', icone: Database, cor: '#06b6d4', Conteudo: DadosSection },
  { id: 'ajuda', grupo: 'Suporte', titulo: 'Ajuda e sobre', resumo: 'Contato, termos e privacidade', icone: CircleHelp, cor: '#64748b', Conteudo: AjudaSection },
]
