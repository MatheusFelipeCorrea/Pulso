import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { hasSessionHint } from '@/utils/sessionHint.js'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { LandingHero } from '@/components/features/landing/LandingHero.jsx'
import {
  LandingAudience,
  LandingBenefits,
  LandingCta,
  LandingFeatures,
  LandingMobile,
  LandingVales,
} from '@/components/features/landing/LandingSections.jsx'
import { LandingFooter } from '@/components/features/landing/LandingFooter.jsx'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'

export default function LandingPage() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const sessionChecked = useAppSelector((state) => state.auth.sessionChecked)

  const { hash, key } = useLocation()

  useEffect(() => {
    const id = hash.replace('#', '')
    if (!id) return undefined
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
    }, 100)
    return () => window.clearTimeout(timer)
    // `key` muda a cada clique: tocar de novo no mesmo link rola de novo
  }, [hash, key])

  if (sessionChecked && isAuthenticated) {
    return <Navigate to={DEFAULT_AUTHENTICATED_ROUTE} replace />
  }

  // PULSO-TASK-223 (PRD-16): quem tinha sessão aguarda o GET /me (como o GuestRoute) em vez de
  // ver a landing piscar antes do redirect. Visitantes sem marcador veem a landing na hora,
  // sem depender do tempo de resposta da API.
  if (!sessionChecked && hasSessionHint()) {
    return (
      <div className="publico publico--esperando">
        <SpinnerDots center label="Carregando..." />
      </div>
    )
  }

  return (
    <div className="publico">
      <PublicHeader />
      <main>
        <LandingHero />
        <LandingVales />
        <LandingFeatures />
        <LandingAudience />
        <LandingBenefits />
        <LandingMobile />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  )
}
