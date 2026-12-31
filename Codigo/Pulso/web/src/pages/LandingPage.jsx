import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { hasSessionHint } from '@/utils/sessionHint.js'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { LandingHero } from '@/components/features/landing/LandingHero.jsx'
import {
  LandingHighlights,
  LandingFeatures,
  LandingAudience,
  LandingBenefits,
  LandingMobile,
  // PULSO-TASK-222 (PRD-07): depoimentos fictícios fora da homepage.
  // LandingTestimonials,
  LandingCta,
} from '@/components/features/landing/LandingSections.jsx'
import { LandingFooter } from '@/components/features/landing/LandingFooter.jsx'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'

export default function LandingPage() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const sessionChecked = useAppSelector((state) => state.auth.sessionChecked)

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
    }, 100)
    return () => window.clearTimeout(timer)
  }, [])

  if (sessionChecked && isAuthenticated) {
    return <Navigate to={DEFAULT_AUTHENTICATED_ROUTE} replace />
  }

  // PULSO-TASK-223 (PRD-16): quem tinha sessão aguarda o GET /me (como o GuestRoute) em vez de
  // ver a landing piscar antes do redirect. Visitantes sem marcador veem a landing na hora,
  // sem depender do tempo de resposta da API.
  if (!sessionChecked && hasSessionHint()) {
    return (
      <div className="landing-page landing-page--checking">
        <SpinnerDots center label="Carregando..." />
      </div>
    )
  }

  return (
    <div className="landing-page">
      <PublicHeader />
      <main>
        <LandingHero />
        <LandingHighlights />
        <LandingFeatures />
        <LandingAudience />
        <LandingBenefits />
        <LandingMobile />
        {/* PULSO-TASK-222 (PRD-07): <LandingTestimonials /> */}
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  )
}
