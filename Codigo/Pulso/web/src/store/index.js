import { configureStore } from '@reduxjs/toolkit'
import themeReducer from './slices/themeSlice'
import authReducer from './slices/authSlice'
import { watchSessionHint } from '@/utils/sessionHint.js'

export const store = configureStore({
    reducer: {
        theme: themeReducer,
        auth: authReducer,
        // transactions: transactionReducer,
        // goals: goalReducer,
        // trips: tripReducer,
        // insights: insightReducer,
        // reminders: reminderReducer,
        // transport: transportReducer,
        // gamification: gamificationReducer,
    },
})

// PULSO-TASK-223 (PRD-16): marcador de sessão usado pela homepage para não piscar antes do redirect.
watchSessionHint(store)