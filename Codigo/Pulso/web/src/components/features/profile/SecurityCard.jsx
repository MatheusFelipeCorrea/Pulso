import { useState } from 'react'
import { KeyRound, Link2, MonitorSmartphone, ShieldCheck } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { formatarData } from '@/utils/modoUso.js'
import { ProfileCard } from './ProfileCard.jsx'
import { PasswordModal } from './PasswordModal.jsx'
import { SessionsModal } from './SessionsModal.jsx'
import { GoogleModal } from './GoogleModal.jsx'

function Linha({ icone: Icone, titulo, detalhe, children }) {
  return (
    <div className="profile-row">
      <Icone size={18} aria-hidden />
      <div>
        <strong>{titulo}</strong>
        <span>{detalhe}</span>
      </div>
      {children}
    </div>
  )
}

export function SecurityCard({ perfil, onDone }) {
  const [modal, setModal] = useState(null)
  const fechar = () => setModal(null)
  const { temSenha, googleConectado, senhaAlteradaEm, sessoesAtivas } = perfil

  return (
    <ProfileCard titulo="Segurança" icone={ShieldCheck}>
      <Linha
        icone={KeyRound}
        titulo="Senha"
        detalhe={
          !temSenha
            ? 'Você ainda não tem senha'
            : senhaAlteradaEm
              ? `Última alteração: ${formatarData(senhaAlteradaEm)}`
              : 'Nunca foi alterada'
        }
      >
        <Button variant="outline" size="sm" onClick={() => setModal('senha')}>
          {temSenha ? 'Alterar senha' : 'Definir senha'}
        </Button>
      </Linha>
      <Linha icone={Link2} titulo="Conta Google" detalhe={googleConectado ? 'Conectada' : 'Não conectada'}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setModal('google')}
          disabled={googleConectado && !temSenha}
        >
          {googleConectado ? 'Desconectar' : 'Conectar'}
        </Button>
      </Linha>
      {googleConectado && !temSenha ? (
        <p className="profile-hint">Defina uma senha para poder desconectar o Google.</p>
      ) : null}
      <Linha
        icone={MonitorSmartphone}
        titulo="Sessões ativas"
        detalhe={sessoesAtivas === 1 ? '1 dispositivo' : `${sessoesAtivas} dispositivos`}
      >
        <Button variant="outline" size="sm" onClick={() => setModal('sessoes')}>
          Ver detalhes
        </Button>
      </Linha>

      {modal === 'senha' ? <PasswordModal perfil={perfil} onClose={fechar} onDone={onDone} /> : null}
      {modal === 'google' ? <GoogleModal perfil={perfil} onClose={fechar} onDone={onDone} /> : null}
      {modal === 'sessoes' ? <SessionsModal onClose={fechar} onDone={onDone} /> : null}
    </ProfileCard>
  )
}
