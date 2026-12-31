import { useCallback, useEffect, useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Spinner, useToast } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { ProfileModal } from './ProfileModal.jsx'
import { CelularCatalogo } from '@/components/illustrations/desenhos/CelularCatalogo.jsx'

const quando = (valor) =>
  new Date(valor).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

function Sessao({ sessao, children }) {
  const Icone = sessao.movel ? Smartphone : Monitor
  const nome = [sessao.sistema, sessao.navegador].filter(Boolean).join(' — ') || 'Aparelho não identificado'

  return (
    <li className={`profile-session${sessao.atual ? ' profile-session--atual' : ''}`}>
      <Icone size={20} aria-hidden />
      <div className="profile-session__info">
        <strong>{nome}</strong>
        <span>
          Último acesso: {quando(sessao.ultimoAcesso)}
          {sessao.ip ? ` · IP ${sessao.ip}` : ''}
        </span>
      </div>
      {children}
    </li>
  )
}

export function SessionsModal({ onClose, onDone }) {
  const toast = useToast()
  const [sessoes, setSessoes] = useState(null)
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(null)

  const carregar = useCallback(async () => {
    try {
      setSessoes(await perfilService.listarSessoes())
      setErro(null)
    } catch (falha) {
      setErro(mensagemDeErro(falha))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial; o estado só muda depois da resposta
    carregar()
  }, [carregar])

  const encerrar = async (chave, acao, sucesso) => {
    setOcupado(chave)
    try {
      await acao()
      toast.success(sucesso)
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    }
    await carregar()
    await onDone()
    setOcupado(null)
  }

  const atual = sessoes?.filter((s) => s.atual) ?? []
  const outras = sessoes?.filter((s) => !s.atual) ?? []

  return (
    <ProfileModal
      isOpen
      onClose={onClose}
      titulo="Sessões ativas"
      cor="indigo"
      desenho={<CelularCatalogo />}
      subtitulo="Aparelhos com a sua conta aberta."
      rodape={
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      {erro ? (
        <p className="profile-erro" role="alert">
          {erro}
        </p>
      ) : null}
      {!sessoes && !erro ? <Spinner /> : null}
      {atual.length ? (
        <>
          <h3 className="profile-subtitle">Sessão atual</h3>
          <ul className="profile-sessions">
            {atual.map((sessao) => (
              <Sessao key={sessao.id} sessao={sessao} />
            ))}
          </ul>
        </>
      ) : null}
      {sessoes ? (
        <>
          <h3 className="profile-subtitle">Outras sessões</h3>
          {outras.length === 0 ? <p className="profile-hint">Nenhum outro aparelho conectado.</p> : null}
          <ul className="profile-sessions">
            {outras.map((sessao) => (
              <Sessao key={sessao.id} sessao={sessao}>
                <Button
                  variant="outline"
                  size="sm"
                  loading={ocupado === sessao.id}
                  disabled={Boolean(ocupado)}
                  onClick={() => encerrar(sessao.id, () => perfilService.encerrarSessao(sessao.id), 'Sessão encerrada.')}
                >
                  Encerrar sessão
                </Button>
              </Sessao>
            ))}
          </ul>
          {outras.length ? (
            <Button
              variant="danger"
              fullWidth
              loading={ocupado === 'todas'}
              disabled={Boolean(ocupado)}
              onClick={() => encerrar('todas', perfilService.encerrarOutrasSessoes, 'Outras sessões encerradas.')}
            >
              Encerrar todas as outras sessões
            </Button>
          ) : null}
          <p className="profile-hint">O aparelho encerrado perde o acesso em até 15 minutos.</p>
        </>
      ) : null}
    </ProfileModal>
  )
}
