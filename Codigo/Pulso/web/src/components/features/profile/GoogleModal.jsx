import { useState } from 'react'
import { InputPassword } from '@/design-system/components/inputs/InputPassword/InputPassword.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { ProfileModal } from './ProfileModal.jsx'
import { Escudo } from '@/components/illustrations/desenhos/Escudo.jsx'

/** Conectar ou desconectar o Google, sempre confirmando a senha quando a conta tem uma. */
export function GoogleModal({ perfil, onClose, onDone }) {
  const toast = useToast()
  const conectado = perfil.googleConectado
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const confirmar = async () => {
    if (enviando || (perfil.temSenha && !senha)) return
    setEnviando(true)
    setErro(null)
    try {
      if (conectado) {
        await perfilService.desconectarGoogle(senha)
        toast.success('Conta Google desconectada.')
        await onDone()
        onClose()
      } else {
        window.location.assign(await perfilService.obterUrlGoogle(senha))
      }
    } catch (falha) {
      setErro(mensagemDeErro(falha))
      setEnviando(false)
    }
  }

  return (
    <ProfileModal
      isOpen
      onClose={onClose}
      onSubmit={confirmar}
      titulo={conectado ? 'Desconectar Google' : 'Conectar Google'}
      cor="azul"
      desenho={<Escudo />}
      subtitulo={
        conectado
          ? 'Você passa a entrar somente com email e senha.'
          : 'Depois de conectar, o botão "Entrar com Google" abre esta conta.'
      }
      rodape={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant={conectado ? 'danger' : 'primary'} loading={enviando} disabled={perfil.temSenha && !senha}>
            {conectado ? 'Desconectar' : 'Continuar no Google'}
          </Button>
        </>
      }
    >
      {perfil.temSenha ? (
        <InputPassword label="Sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
      ) : null}
      {erro ? (
        <p className="profile-erro" role="alert">
          {erro}
        </p>
      ) : null}
    </ProfileModal>
  )
}
