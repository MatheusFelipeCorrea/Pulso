import { useState } from 'react'
import { KeyRound, Link2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Grupo, Linha } from '@/components/features/settings/ui.jsx'
import { formatarData } from '@/utils/modoUso.js'
import { GoogleModal } from './GoogleModal.jsx'
import { PasswordModal } from './PasswordModal.jsx'

export function SecurityCard({ perfil, onDone }) {
  const [modal, setModal] = useState(null)
  const fechar = () => setModal(null)
  const { temSenha, googleConectado, senhaAlteradaEm } = perfil

  return (
    <Grupo titulo="Como você entra">
      <Linha
        icone={KeyRound}
        cor="roxo"
        titulo="Senha"
        descricao={
          !temSenha
            ? 'Você ainda não tem uma'
            : senhaAlteradaEm
              ? `Trocada em ${formatarData(senhaAlteradaEm)}`
              : 'A mesma desde o começo'
        }
      >
        <Button variant="secondary" size="sm" onClick={() => setModal('senha')}>
          {temSenha ? 'Trocar senha' : 'Criar senha'}
        </Button>
      </Linha>
      <Linha
        icone={Link2}
        cor="azul"
        titulo="Conta Google"
        descricao={
          googleConectado && !temSenha
            ? 'Conectada. Cria uma senha antes de desconectar, senão você fica sem entrar.'
            : googleConectado
              ? 'Conectada'
              : 'Não conectada'
        }
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setModal('google')}
          disabled={googleConectado && !temSenha}
        >
          {googleConectado ? 'Desconectar' : 'Conectar'}
        </Button>
      </Linha>
      {modal === 'senha' ? <PasswordModal perfil={perfil} onClose={fechar} onDone={onDone} /> : null}
      {modal === 'google' ? <GoogleModal perfil={perfil} onClose={fechar} onDone={onDone} /> : null}
    </Grupo>
  )
}
