import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputPassword } from '@/design-system/components/inputs/InputPassword/InputPassword.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { ProfileCard } from './ProfileCard.jsx'
import { ProfileModal } from './ProfileModal.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'

function DeleteAccountModal({ perfil, onClose }) {
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState(null)
  const [excluindo, setExcluindo] = useState(false)
  const valido = perfil.temSenha ? Boolean(valor) : valor === 'EXCLUIR'

  const excluir = async () => {
    if (!valido || excluindo) return
    setExcluindo(true)
    setErro(null)
    try {
      await perfilService.excluirConta(perfil.temSenha ? { senha: valor } : { confirmacao: valor })
      // Carregamento completo: limpa o estado em memória e não passa pela rota protegida
      window.location.replace('/')
    } catch (falha) {
      setErro(mensagemDeErro(falha))
      setExcluindo(false)
    }
  }

  return (
    <ProfileModal
      isOpen
      onClose={onClose}
      onSubmit={excluir}
      titulo="Excluir minha conta"
      cor="vermelho"
      desenho={<Pulsinho humor="preocupado" tamanho={124} />}
      subtitulo="Esta ação é definitiva e não pode ser desfeita."
      rodape={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" loading={excluindo} disabled={!valido}>
            Excluir definitivamente
          </Button>
        </>
      }
    >
      <ul className="profile-list">
        <li>Transações, metas, orçamentos, viagens, lembretes e conquistas serão apagados.</li>
        <li>Nos grupos com outras pessoas, a administração passa para outro membro. Seus aportes, despesas e mensagens saem do grupo.</li>
        <li>Grupos em que só você está serão apagados.</li>
      </ul>
      <p className="profile-hint">
        Quer guardar uma cópia? <Link to="/reports" className="profile-link">Exporte seus relatórios</Link> antes.
      </p>
      {perfil.temSenha ? (
        <InputPassword label="Confirme sua senha" value={valor} onChange={(e) => setValor(e.target.value)} autoComplete="current-password" />
      ) : (
        <InputText label="Digite EXCLUIR para confirmar" value={valor} onChange={(e) => setValor(e.target.value)} />
      )}
      {erro ? (
        <p className="profile-erro" role="alert">
          {erro}
        </p>
      ) : null}
    </ProfileModal>
  )
}

export function DangerZone({ perfil }) {
  const [aberto, setAberto] = useState(false)

  return (
    <ProfileCard titulo="Zona de perigo" descricao="Apaga sua conta e todos os seus dados." icone={TriangleAlert} perigo>
      <Button variant="danger" onClick={() => setAberto(true)}>
        Excluir minha conta
      </Button>
      {aberto ? <DeleteAccountModal perfil={perfil} onClose={() => setAberto(false)} /> : null}
    </ProfileCard>
  )
}
