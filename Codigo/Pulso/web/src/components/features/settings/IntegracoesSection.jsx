import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, KeyRound } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { Spinner, useToast } from '@/design-system/components'
import { useCarregar } from '@/hooks/useCarregar.js'
import { desconectarGoogle, obterStatusGoogle, obterUrlGoogle } from '@/services/calendarService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Aviso, Grupo, Linha } from './ui.jsx'

export function IntegracoesSection() {
  const toast = useToast()
  const { dados: status, setDados: setStatus, erro, carregar } = useCarregar(obterStatusGoogle, 'Não foi possível consultar o Google Agenda.')
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  if (!status) return erro ? <Aviso erro={erro} onRetry={carregar} /> : <Spinner />

  const conectar = async () => {
    setOcupado(true)
    try {
      const { url } = await obterUrlGoogle()
      window.location.assign(url)
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
      setOcupado(false)
    }
  }

  const desconectar = async () => {
    setOcupado(true)
    try {
      await desconectarGoogle()
      setStatus({ conectado: false, email: null })
      toast.success('Google Agenda desconectado.')
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setOcupado(false)
      setConfirmando(false)
    }
  }

  return (
    <div className="cfg-stack">
      <Grupo titulo="Agenda">
        <Linha
          icone={CalendarDays}
          titulo="Google Agenda"
          descricao={
            status.conectado ? `Conectado${status.email ? `: ${status.email}` : ''}` : 'Leve seus lembretes para a agenda.'
          }
        >
          <Button variant="outline" size="sm" loading={ocupado} onClick={status.conectado ? () => setConfirmando(true) : conectar}>
            {status.conectado ? 'Desconectar' : 'Conectar'}
          </Button>
        </Linha>
      </Grupo>
      <Grupo titulo="Acesso">
        <Linha icone={KeyRound} titulo="Entrar com o Google" descricao="Fica na área de segurança do seu perfil.">
          <Link to="/profile" className="profile-link">
            Abrir Meu Perfil
          </Link>
        </Linha>
      </Grupo>
      <ConfirmModal
        isOpen={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={desconectar}
        title="Desconectar o Google Agenda?"
        message="Os lembretes deixam de ser sincronizados."
        confirmLabel="Desconectar"
        loading={ocupado}
      />
    </div>
  )
}
