import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useToast } from '@/design-system/components'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { PersonalDataCard } from '@/components/features/profile/PersonalDataCard.jsx'
import { SecurityCard } from '@/components/features/profile/SecurityCard.jsx'
import { ProfileHero } from '@/components/features/profile/ProfileHero.jsx'
import { SessionsCard } from '@/components/features/profile/SessionsCard.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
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
      setErro(mensagemDeErro(falha, 'Foi só a busca que falhou.'))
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
      toast.error('O Google não conectou. Tenta de novo.')
      return
    }
    perfilService
      .confirmarGoogle(token)
      .then(() => toast.success('Conta Google conectada'))
      .catch((falha) => toast.error(mensagemDeErro(falha)))
      .finally(carregar)
  }, [params, setParams, toast, carregar])

  const aoMudar = async (novo) => {
    setPerfil(novo)
    await atualizarUsuario()
  }

  return (
    <Tela titulo="Seu perfil">
      {!perfil && erro ? <ErrorState title="Não consegui abrir seu perfil" message={erro} onRetry={carregar} /> : null}
      {!perfil && !erro ? (
        <div className="tela" aria-busy="true">
          <Skeleton variant="card" height={170} />
          <Skeleton variant="card" height={420} />
        </div>
      ) : null}
      {perfil ? (
        <>
          <ProfileHero perfil={perfil} onChange={aoMudar} />
          <div className="duas perfil-duas">
            <PersonalDataCard perfil={perfil} onChange={aoMudar} />
            <div className="vt-coluna">
              <SecurityCard perfil={perfil} onDone={carregar} />
              <SessionsCard key={perfil.senhaAlteradaEm} />
              <DangerZone perfil={perfil} />
            </div>
          </div>
        </>
      ) : null}
    </Tela>
  )
}
