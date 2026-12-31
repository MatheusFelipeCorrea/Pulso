import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ToastProvider } from './design-system/components/feedback/Toast/ToastContext.jsx'
import { AuthBootstrap } from './components/routing/AuthBootstrap'
import { ProtectedRoute, GuestRoute } from './components/routing/ProtectedRoute'
import { CarregandoTela } from './components/routing/CarregandoTela.jsx'
import { telaSobDemanda } from './utils/telaSobDemanda.js'
import LandingPage from './pages/LandingPage'

// Cada tela é um pacote à parte: quem abre a homepage não baixa a área logada
const MainLayout = telaSobDemanda(() => import('./components/layouts/MainLayout/MainLayout.jsx'))
const DesignSystemDemo = telaSobDemanda(() => import('./pages/DesignSystemDemo'))
const Register = telaSobDemanda(() => import('./pages/Register'))
const RegisterEmailSent = telaSobDemanda(() => import('./pages/RegisterEmailSent'))
const AuthCallback = telaSobDemanda(() => import('./pages/AuthCallback'))
const VerifyEmail = telaSobDemanda(() => import('./pages/VerifyEmail'))
const Login = telaSobDemanda(() => import('./pages/Login'))
const ForgotPassword = telaSobDemanda(() => import('./pages/ForgotPassword'))
const ForgotPasswordEmailSent = telaSobDemanda(() => import('./pages/ForgotPasswordEmailSent'))
const ResetPassword = telaSobDemanda(() => import('./pages/ResetPassword'))
const ResetPasswordSuccess = telaSobDemanda(() => import('./pages/ResetPasswordSuccess'))
const TermsOfUse = telaSobDemanda(() => import('./pages/TermsOfUse'))
const PrivacyPolicy = telaSobDemanda(() => import('./pages/PrivacyPolicy'))
const NotFound = telaSobDemanda(() => import('./pages/NotFound'))
const DashboardPage = telaSobDemanda(() => import('./pages/DashboardPage'))
const AchievementsPage = telaSobDemanda(() => import('./pages/AchievementsPage'))
const TransactionsPage = telaSobDemanda(() => import('./pages/TransactionsPage'))
const TransportVoucherPage = telaSobDemanda(() => import('./pages/TransportVoucherPage'))
const BudgetPage = telaSobDemanda(() => import('./pages/BudgetPage'))
const CalendarPage = telaSobDemanda(() => import('./pages/CalendarPage'))
const DebtsPage = telaSobDemanda(() => import('./pages/DebtsPage'))
const GoalsPage = telaSobDemanda(() => import('./pages/GoalsPage'))
const TripsPage = telaSobDemanda(() => import('./pages/TripsPage'))
const TripDetailPage = telaSobDemanda(() => import('./pages/TripDetailPage'))
const GroupsPage = telaSobDemanda(() => import('./pages/GroupsPage'))
const GroupDetailPage = telaSobDemanda(() => import('./pages/GroupDetailPage'))
const NotificationsPage = telaSobDemanda(() => import('./pages/NotificationsPage'))
const GroupJoinRedirect = telaSobDemanda(() => import('./pages/GroupJoinRedirect'))
const PurchasePlanningPage = telaSobDemanda(() => import('./pages/PurchasePlanningPage'))
const ExpenseSplitPage = telaSobDemanda(() => import('./pages/ExpenseSplitPage'))
const ReportsPage = telaSobDemanda(() => import('./pages/ReportsPage'))
const InsightsPage = telaSobDemanda(() => import('./pages/InsightsPage'))
const ChatbotPage = telaSobDemanda(() => import('./pages/ChatbotPage'))
const Profile = telaSobDemanda(() => import('./pages/Profile'))
const SettingsPage = telaSobDemanda(() => import('./pages/SettingsPage'))

function App() {
  return (
    <ToastProvider>
      <AuthBootstrap>
        <Suspense fallback={<CarregandoTela />}>
          <Routes>
            {/* Público — landing */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth — só visitantes */}
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />
            <Route path="/register/email-sent" element={<RegisterEmailSent />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-password/email-sent" element={<ForgotPasswordEmailSent />} />
            <Route path="/reset-password/success" element={<ResetPasswordSuccess />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/termos" element={<TermsOfUse />} />
            <Route path="/privacidade" element={<PrivacyPolicy />} />
            <Route path="/design-system" element={<DesignSystemDemo />} />

            {/* Área logada */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="transport-voucher" element={<TransportVoucherPage />} />
                <Route path="budget" element={<BudgetPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="debts" element={<DebtsPage />} />
                <Route path="goals" element={<GoalsPage />} />
                <Route path="trips" element={<TripsPage />} />
                <Route path="trips/:id" element={<TripDetailPage />} />
                <Route path="groups/join/:codigo" element={<GroupJoinRedirect />} />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="groups/:id" element={<GroupDetailPage />} />
                <Route path="purchase-planning" element={<PurchasePlanningPage />} />
                <Route path="expense-split" element={<ExpenseSplitPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="insights" element={<InsightsPage />} />
                <Route path="chatbot" element={<ChatbotPage />} />
                <Route path="achievements" element={<AchievementsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings/:secao?" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthBootstrap>
    </ToastProvider>
  )
}

export default App
