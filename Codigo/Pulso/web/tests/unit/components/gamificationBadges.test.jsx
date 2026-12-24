import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AchievementBadge } from '../../../src/components/features/gamification/AchievementBadge/AchievementBadge.jsx'
import { EloEmblem } from '../../../src/components/features/gamification/EloEmblem/EloEmblem.jsx'
import { corDoElo, DIVISOES, ELOS } from '../../../src/utils/gamification/achievementTheme.js'

const conquista = { nome: 'Lenda', raridade: 'LENDARIA', categoria: 'ELOS', icone: 'Sparkles' }

describe('AchievementBadge (PULSO-TASK-259)', () => {
  it('desbloqueada: rótulo com nome, raridade e estado; cores da raridade e da categoria', () => {
    render(<AchievementBadge {...conquista} desbloqueada />)
    const badge = screen.getByRole('img', { name: 'Lenda, conquista lendária, desbloqueada' })
    expect(badge).toHaveClass('pulso-badge--lendaria', 'pulso-badge--desbloqueada')
    expect(badge.style.getPropertyValue('--pulso-badge-raridade')).toBe('var(--ds-rarity-lendaria)')
    expect(badge.style.getPropertyValue('--pulso-badge-categoria')).toBe('var(--ds-achievement-elos)')
  })

  it('nova: marca o brilho de desbloqueio', () => {
    render(<AchievementBadge {...conquista} desbloqueada nova />)
    expect(screen.getByRole('img', { name: /desbloqueada agora/ })).toHaveClass('pulso-badge--nova')
  })

  it('bloqueada com progresso: cinza, anel parcial e progresso no rótulo', () => {
    render(<AchievementBadge {...conquista} raridade="RARA" progresso={{ atual: 4, alvo: 10 }} />)
    const badge = screen.getByRole('img', { name: 'Lenda, conquista rara, bloqueada, 4 de 10' })
    expect(badge).toHaveClass('pulso-badge--bloqueada')
    expect(badge.style.getPropertyValue('--pulso-badge-raridade')).toBe('var(--ds-badge-locked-frame)')
    expect(screen.getByTestId('badge-progresso')).toHaveAttribute('stroke-dasharray', '40 100')
  })

  it('bloqueada sem progresso não desenha o anel; "nova" só vale desbloqueada', () => {
    render(<AchievementBadge {...conquista} nova />)
    const badge = screen.getByRole('img', { name: 'Lenda, conquista lendária, bloqueada' })
    expect(badge).not.toHaveClass('pulso-badge--nova')
    expect(screen.queryByTestId('badge-progresso')).toBeNull()
  })

  it('tamanhos e ícone desconhecido caem no padrão', () => {
    render(<AchievementBadge {...conquista} icone="NaoExiste" size="lg" desbloqueada />)
    expect(screen.getByRole('img').style.width).toBe('112px')
  })
})

describe('EloEmblem (PULSO-TASK-259)', () => {
  it.each(Object.keys(ELOS).flatMap((tier) => DIVISOES.map((divisao) => [tier, divisao])))(
    '%s %s tem rótulo e divisão',
    (tier, divisao) => {
      const { container } = render(<EloEmblem tier={tier} divisao={divisao} />)
      expect(screen.getByRole('img', { name: `Elo ${ELOS[tier].nome} ${divisao}` })).toBeInTheDocument()
      expect(container.querySelector('text')).toHaveTextContent(divisao)
    }
  )

  it('a forma evolui: escudo, asas, coroa', () => {
    const { rerender } = render(<EloEmblem tier="PRATA" divisao="I" />)
    expect(screen.queryByTestId('elo-asas')).toBeNull()
    rerender(<EloEmblem tier="OURO" divisao="I" />)
    expect(screen.getByTestId('elo-asas')).toBeInTheDocument()
    expect(screen.queryByTestId('elo-coroa')).toBeNull()
    rerender(<EloEmblem tier="LENDARIO" divisao="I" />)
    expect(screen.getByTestId('elo-coroa')).toBeInTheDocument()
  })

  it('tier desconhecido usa Bronze', () => {
    expect(corDoElo('XYZ')).toEqual({ de: 'var(--ds-elo-bronze-from)', para: 'var(--ds-elo-bronze-to)' })
    render(<EloEmblem tier="XYZ" />)
    expect(screen.getByRole('img', { name: 'Elo Bronze' })).toBeInTheDocument()
  })
})
