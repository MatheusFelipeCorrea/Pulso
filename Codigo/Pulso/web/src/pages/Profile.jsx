import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useToast } from '@/design-system/components'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { IdentityCard } from '@/components/features/profile/IdentityCard.jsx'
import { PersonalDataCard } from '@/components/features/profile/PersonalDataCard.jsx'
import { SecurityCard } from '@/components/features/profile/SecurityCard.jsx'
import { ProgressCard } from '@/components/features/profile/ProgressCard.jsx'
import { DangerZone } from '@/components/features/profile/DangerZone.jsx'
import { useAtualizarUsuario } from '@/hooks/useAtualizarUsuario.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'

/** Meu Perfil (PULSO-EPIC-021): quem é a pessoa e como a conta é protegida. */
export default function Profile() {
  const toast = useToast()
  const atualizarUsuario = useAtualizarUsuario()
  const [params, setParams] = useSearchParams()
  const [perfil, setPerfil] = useState(null)
  const [erro, setErro] = useState(null)
  const retornoTratado = useRef(false)

  const carregar = useCallback(async () => {
    try {
      setPerfil(await perfilService.obterPerfil())
      setErro(null)
    } catch (falha) {
      setErro(mensagemDeErro(falha, 'Não foi possível carregar o perfil.'))
    }
  }, [])

  const voltandoDoGoogle = useRef(params.has('googleLink'))

  useEffect(() => {
    if (voltandoDoGoogle.current) return
    carregar()
  }, [carregar])

  // Volta do "Conectar Google"
  useEffect(() => {
    const token = params.get('googleLink')
    const falhou = params.get('google') === 'erro'
    if ((!token && !falhou) || retornoTratado.current) return
    retornoTratado.current = true
    setParams({}, { replace: true })

    if (falhou) {
      toast.error('A conexão com o Google foi cancelada ou falhou.')
      return
    }
    perfilService
      .confirmarGoogle(token)
      .then(() => toast.success('Conta Google conectada.'))
      .catch((falha) => toast.error(mensagemDeErro(falha)))
      .finally(carregar)
  }, [params, setParams, toast, carregar])

  const aoMudar = async (novo) => {
    setPerfil(novo)
    await atualizarUsuario()
  }

  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <h1>Meu Perfil</h1>
        <p>Seus dados, segurança e progresso</p>
      </header>

      {!perfil && erro ? <ErrorState message={erro} onRetry={carregar} /> : null}
      {!perfil && !erro ? (
        <div className="profile-grid" aria-busy="true" aria-label="Carregando perfil">
          <Skeleton variant="rect" height={320} />
          <Skeleton variant="rect" height={320} />
        </div>
      ) : null}
      {perfil ? (
        <div className="profile-grid">
          <div className="profile-column">
            <IdentityCard perfil={perfil} onChange={aoMudar} />
            <PersonalDataCard perfil={perfil} onChange={aoMudar} />
          </div>
          <div className="profile-column">
            <SecurityCard perfil={perfil} onDone={carregar} />
            <ProgressCard />
            <DangerZone perfil={perfil} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
