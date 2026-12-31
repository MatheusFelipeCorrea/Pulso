import { SecurityCard } from '@/components/features/profile/SecurityCard.jsx'
import { SessionsCard } from '@/components/features/profile/SessionsCard.jsx'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as perfilService from '@/services/perfilService.js'
import { Espera } from './ui.jsx'

export function SegurancaSection() {
  const { dados: perfil, erro, carregar } = useCarregar(perfilService.obterPerfil, 'Não consegui abrir a segurança.')
  if (!perfil) return <Espera erro={erro} onRetry={carregar} />
  return (
    <>
      <SecurityCard perfil={perfil} onDone={carregar} />
      {/* trocar a senha derruba os outros aparelhos: a lista busca de novo */}
      <SessionsCard key={perfil.senhaAlteradaEm} />
    </>
  )
}
