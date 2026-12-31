import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { store } from './store'
import App from './App'
import { AppErrorBoundary } from './components/AppErrorBoundary.jsx'
import { ThemeProvider } from './components/ThemeProvider.jsx'
// Letras servidas pelo próprio site
import '@fontsource-variable/funnel-display/index.css'
import '@fontsource-variable/funnel-sans/index.css'
// Design System - Foundation (devem ser importados antes do globals.css)
import './design-system/styles/tokens.css'
import './design-system/styles/base.css'
import './design-system/styles/components.css'
import './design-system/styles/animations.css'
import './styles/globals.css'
import './styles/auth.css'
import './styles/legal.css'
import './styles/pulso-components.css'
import './styles/gamification.css'
import './styles/achievements.css'
import './styles/sidebar.css'
import './styles/transactions.css'
import './styles/categories.css'
import './styles/budget.css'
import './styles/calendar.css'
import './styles/transport.css'
import './styles/debts.css'
import './styles/goals.css'
import './styles/trips.css'
import './styles/groups.css'
import './styles/purchase-planning.css'
import './styles/expense-split.css'
import './styles/landing.css'
import './styles/dashboard.css'
import './styles/reports.css'
import './styles/insights.css'
import './styles/profile.css'
import './styles/chatbot.css'
import './styles/responsive.css'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AppErrorBoundary>
            <Provider store={store}>
                <BrowserRouter>
                    <ThemeProvider>
                        <App />
                    </ThemeProvider>
                </BrowserRouter>
            </Provider>
        </AppErrorBoundary>
    </StrictMode>
)
