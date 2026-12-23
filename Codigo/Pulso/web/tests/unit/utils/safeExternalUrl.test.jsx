import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getSafeHttpUrl, isHttpUrl } from '@/utils/safeExternalUrl.js'
import { TripDetailObservationsSection } from '@/components/features/trips/detail/TripDetailObservationsSection.jsx'

describe('safeExternalUrl (PULSO-TASK-176 / SEC-13)', () => {
  it('aceita apenas http e https', () => {
    expect(isHttpUrl('https://exemplo.com')).toBe(true)
    expect(isHttpUrl('http://exemplo.com/a?b=1')).toBe(true)
    expect(isHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isHttpUrl('JaVaScRiPt:alert(1)')).toBe(false)
    expect(isHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false)
    expect(isHttpUrl('ftp://exemplo.com')).toBe(false)
    expect(isHttpUrl('')).toBe(false)
    expect(isHttpUrl(null)).toBe(false)
  })

  it('getSafeHttpUrl devolve a URL segura ou null', () => {
    expect(getSafeHttpUrl(' https://exemplo.com ')).toBe('https://exemplo.com')
    expect(getSafeHttpUrl('javascript:alert(1)')).toBeNull()
  })

  it('não renderiza link para observação gravada com javascript:', () => {
    render(
      <TripDetailObservationsSection
        observacoes={[
          { id: 'o1', titulo: 'Perigoso', linkUrl: 'javascript:alert(1)', checklist: [] },
          { id: 'o2', titulo: 'Seguro', linkUrl: 'https://exemplo.com/roteiro', checklist: [] },
        ]}
      />
    )

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', 'https://exemplo.com/roteiro')
  })
})
