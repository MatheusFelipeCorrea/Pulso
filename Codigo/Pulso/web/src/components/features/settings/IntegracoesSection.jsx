import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, KeyRound } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { useToast } from '@/design-system/components'
import { useCarregar } from '@/hooks/useCarregar.js'
import { desconectarGoogle, obterStatusGoogle, obterUrlGoogle } from '@/services/calendarService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Espera, Grupo, Linha } from './ui.jsx'

export function IntegracoesSection() {
  const toast = useToast()
  const {
    dados: status,
    setDados: setStatus,
    erro,
    carregar,
  } = useCarregar(obterStatusGoogle, 'Não consegui falar com o Google Agenda.')
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  if (!status) return <Espera erro={erro} onRetry={carregar} />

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
      toast.success('Google Agenda desconectado')
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setOcupado(false)
      setConfirmando(false)
    }
  }

  return (
    <>
      <Grupo titulo="Google">
        <Linha
          icone={CalendarDays}
          cor="azul"
          titulo="Google Agenda"
          descricao={status.conectado ? status.email || 'Conectado' : 'Seus lembretes viram eventos na agenda.'}
        >
          <Button
            variant="secondary"
            size="sm"
            loading={ocupado}
            onClick={status.conectado ? () => setConfirmando(true) : conectar}
          >
            {status.conectado ? 'Desconectar' : 'Conectar'}
          </Button>
        </Linha>
        <Linha icone={KeyRound} cor="verde" titulo="Entrar com o Google" descricao="Fica em Segurança.">
          <Link to="/settings/seguranca" className="link-tela">
            Abrir
          </Link>
        </Linha>
      </Grupo>
      <ConfirmModal
        isOpen={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={desconectar}
        title="Desconectar o Google Agenda?"
        message="Os lembretes novos param de ir pra agenda. Os que já foram continuam lá."
        confirmLabel="Desconectar"
        loading={ocupado}
      />
    </>
  )
}
