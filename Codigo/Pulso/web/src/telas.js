import { matchPath } from 'react-router-dom'
import { telaSobDemanda } from './utils/telaSobDemanda.js'
import { hasSessionHint } from './utils/sessionHint.js'

// Cada tela é um pacote à parte: quem abre a homepage não baixa a área logada
export const MainLayout = telaSobDemanda(() => import('./components/layouts/MainLayout/MainLayout.jsx'))
// catálogo dos componentes: só na máquina de quem desenvolve, nunca no site publicado
export const DesignSystemDemo = import.meta.env.DEV ? telaSobDemanda(() => import('./pages/DesignSystemDemo')) : null
export const Register = telaSobDemanda(() => import('./pages/Register'))
export const RegisterEmailSent = telaSobDemanda(() => import('./pages/RegisterEmailSent'))
export const AuthCallback = telaSobDemanda(() => import('./pages/AuthCallback'))
export const VerifyEmail = telaSobDemanda(() => import('./pages/VerifyEmail'))
export const Login = telaSobDemanda(() => import('./pages/Login'))
export const ForgotPassword = telaSobDemanda(() => import('./pages/ForgotPassword'))
export const ForgotPasswordEmailSent = telaSobDemanda(() => import('./pages/ForgotPasswordEmailSent'))
export const ResetPassword = telaSobDemanda(() => import('./pages/ResetPassword'))
export const ResetPasswordSuccess = telaSobDemanda(() => import('./pages/ResetPasswordSuccess'))
export const TermsOfUse = telaSobDemanda(() => import('./pages/TermsOfUse'))
export const PrivacyPolicy = telaSobDemanda(() => import('./pages/PrivacyPolicy'))
export const NotFound = telaSobDemanda(() => import('./pages/NotFound'))
export const DashboardPage = telaSobDemanda(() => import('./pages/DashboardPage'))
export const AchievementsPage = telaSobDemanda(() => import('./pages/AchievementsPage'))
export const TransactionsPage = telaSobDemanda(() => import('./pages/TransactionsPage'))
export const TransportVoucherPage = telaSobDemanda(() => import('./pages/TransportVoucherPage'))
export const BudgetPage = telaSobDemanda(() => import('./pages/BudgetPage'))
export const CalendarPage = telaSobDemanda(() => import('./pages/CalendarPage'))
export const DebtsPage = telaSobDemanda(() => import('./pages/DebtsPage'))
export const GoalsPage = telaSobDemanda(() => import('./pages/GoalsPage'))
export const TripsPage = telaSobDemanda(() => import('./pages/TripsPage'))
export const TripDetailPage = telaSobDemanda(() => import('./pages/TripDetailPage'))
export const GroupsPage = telaSobDemanda(() => import('./pages/GroupsPage'))
export const GroupDetailPage = telaSobDemanda(() => import('./pages/GroupDetailPage'))
export const NotificationsPage = telaSobDemanda(() => import('./pages/NotificationsPage'))
export const GroupJoinRedirect = telaSobDemanda(() => import('./pages/GroupJoinRedirect'))
export const PurchasePlanningPage = telaSobDemanda(() => import('./pages/PurchasePlanningPage'))
export const ExpenseSplitPage = telaSobDemanda(() => import('./pages/ExpenseSplitPage'))
export const ReportsPage = telaSobDemanda(() => import('./pages/ReportsPage'))
export const InsightsPage = telaSobDemanda(() => import('./pages/InsightsPage'))
export const ChatbotPage = telaSobDemanda(() => import('./pages/ChatbotPage'))
export const Profile = telaSobDemanda(() => import('./pages/Profile'))
export const SettingsPage = telaSobDemanda(() => import('./pages/SettingsPage'))

const LOGADAS = [
  ['/dashboard', DashboardPage],
  ['/transactions', TransactionsPage],
  ['/transport-voucher', TransportVoucherPage],
  ['/budget', BudgetPage],
  ['/calendar', CalendarPage],
  ['/debts', DebtsPage],
  ['/goals', GoalsPage],
  ['/trips', TripsPage],
  ['/trips/:id', TripDetailPage],
  ['/groups/join/:codigo', GroupJoinRedirect],
  ['/groups', GroupsPage],
  ['/groups/:id', GroupDetailPage],
  ['/purchase-planning', PurchasePlanningPage],
  ['/expense-split', ExpenseSplitPage],
  ['/reports', ReportsPage],
  ['/insights', InsightsPage],
  ['/chatbot', ChatbotPage],
  ['/achievements', AchievementsPage],
  ['/notifications', NotificationsPage],
  ['/profile', Profile],
  ['/settings/:secao?', SettingsPage],
]

/**
 * Quem já está com a conta aberta esperava três voltas ao servidor: confirmar a sessão, baixar a moldura e só
 * então a tela. Aqui a moldura e a tela do endereço começam a descer junto com a confirmação.
 */
export function adiantarTela(endereco = window.location.pathname) {
  const tela = LOGADAS.find(([rota]) => matchPath(rota, endereco))?.[1]
  if (!tela || !hasSessionHint()) return false
  MainLayout.adiantar()
  tela.adiantar()
  return true
}
