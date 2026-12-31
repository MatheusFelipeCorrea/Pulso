import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ToastProvider } from './design-system/components/feedback/Toast/ToastContext.jsx'
import { AuthBootstrap } from './components/routing/AuthBootstrap'
import { ProtectedRoute, GuestRoute } from './components/routing/ProtectedRoute'
import { CarregandoTela } from './components/routing/CarregandoTela.jsx'
import { useTituloDaPagina } from './hooks/useTituloDaPagina.js'
import {
  MainLayout,
  DesignSystemDemo,
  Register,
  RegisterEmailSent,
  AuthCallback,
  VerifyEmail,
  Login,
  ForgotPassword,
  ForgotPasswordEmailSent,
  ResetPassword,
  ResetPasswordSuccess,
  TermsOfUse,
  PrivacyPolicy,
  NotFound,
  DashboardPage,
  AchievementsPage,
  TransactionsPage,
  TransportVoucherPage,
  BudgetPage,
  CalendarPage,
  DebtsPage,
  GoalsPage,
  TripsPage,
  TripDetailPage,
  GroupsPage,
  GroupDetailPage,
  NotificationsPage,
  GroupJoinRedirect,
  PurchasePlanningPage,
  ExpenseSplitPage,
  ReportsPage,
  InsightsPage,
  ChatbotPage,
  Profile,
  SettingsPage,
} from './telas.js'
import LandingPage from './pages/LandingPage'

function App() {
  useTituloDaPagina()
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
            {DesignSystemDemo ? <Route path="/design-system" element={<DesignSystemDemo />} /> : null}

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
