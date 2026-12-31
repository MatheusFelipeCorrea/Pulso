import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputPassword } from '@/design-system/components/inputs/InputPassword/InputPassword.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Quadro } from '@/components/tela/Tela.jsx'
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
      onClose={onClose}
      erro={erro}
      onSubmit={excluir}
      titulo="Excluir a conta?"
      cor="vermelho"
      desenho={<Pulsinho humor="preocupado" tamanho={124} />}
      subtitulo="Não tem volta."
      rodape={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" loading={excluindo} disabled={!valido}>
            Excluir de vez
          </Button>
        </>
      }
    >
      <ul className="lista-pontos">
        <li>Transações, metas, limites, viagens, lembretes e conquistas somem.</li>
        <li>
          Nos grupos com mais gente, outra pessoa passa a cuidar. O que você colocou, gastou e escreveu sai de lá.
        </li>
        <li>Grupos só com você somem também.</li>
      </ul>
      <p>
        Quer guardar uma cópia?{' '}
        <Link to="/reports" className="link-tela">
          Baixa seus relatórios
        </Link>{' '}
        antes.
      </p>
      {perfil.temSenha ? (
        <InputPassword
          label="Sua senha, pra confirmar"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          autoComplete="current-password"
        />
      ) : (
        <InputText label="Escreve EXCLUIR pra confirmar" value={valor} onChange={(e) => setValor(e.target.value)} />
      )}
    </ProfileModal>
  )
}

export function DangerZone({ perfil }) {
  const [aberto, setAberto] = useState(false)

  return (
    <Quadro titulo="Excluir a conta" texto="Apaga tudo que é seu, e não tem volta.">
      <div>
        <Button variant="danger" onClick={() => setAberto(true)}>
          Excluir minha conta
        </Button>
      </div>
      {aberto ? <DeleteAccountModal perfil={perfil} onClose={() => setAberto(false)} /> : null}
    </Quadro>
  )
}
