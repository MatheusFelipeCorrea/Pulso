import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Medal, Trophy } from 'lucide-react'
import { obterResumo } from '@/services/gamificationService.js'
import { ProfileCard } from './ProfileCard.jsx'

/** Resumo da gamificação. Some quando o módulo está desligado ou a consulta falha. */
export function ProgressCard() {
  const [resumo, setResumo] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    obterResumo({ signal: controller.signal })
      .then(setResumo)
      .catch(() => {})
    return () => controller.abort()
  }, [])

  if (!resumo || resumo.ativa === false) return null

  const itens = [
    { icone: Flame, rotulo: 'Streak', valor: `${resumo.streak?.atual ?? 0} dias` },
    { icone: Medal, rotulo: 'Elo', valor: resumo.xp?.elo?.rotulo ?? '—' },
    { icone: Trophy, rotulo: 'Conquistas', valor: `${resumo.conquistas?.desbloqueadas ?? 0}/${resumo.conquistas?.total ?? 0}` },
  ]

  return (
    <ProfileCard titulo="Seu progresso" icone={Trophy}>
      <ul className="profile-progress">
        {itens.map(({ icone: Icone, rotulo, valor }) => (
          <li key={rotulo}>
            <Icone size={18} aria-hidden />
            <strong>{valor}</strong>
            <span>{rotulo}</span>
          </li>
        ))}
      </ul>
      <Link className="profile-link" to="/achievements">
        Ver gamificação completa
      </Link>
    </ProfileCard>
  )
}
