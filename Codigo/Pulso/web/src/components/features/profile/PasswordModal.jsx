import { useState } from 'react'
import { InputPassword } from '@/design-system/components/inputs/InputPassword/InputPassword.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import { PasswordRulesChecklist, PasswordStrengthBar } from '@/components/auth/PasswordStrengthHints.jsx'
import { allPasswordRulesPassed, SO_ESTES_SIMBOLOS, temCaractereRecusado } from '@/utils/passwordStrength.js'
import * as perfilService from '@/services/perfilService.js'
import { formatarData, mensagemDeErro } from '@/utils/modoUso.js'
import { ProfileModal } from './ProfileModal.jsx'
import { Escudo } from '@/components/illustrations/desenhos/Escudo.jsx'

/** "Alterar senha" para quem já tem; "Definir senha" para conta criada pelo Google. */
export function PasswordModal({ perfil, onClose, onDone }) {
  const toast = useToast()
  const definindo = !perfil.temSenha
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const igualAtual = !definindo && Boolean(nova) && nova === atual
  const conferem = Boolean(confirmar) && nova === confirmar
  const caractereInvalido = temCaractereRecusado(nova)
  const valido =
    (definindo || Boolean(atual)) && allPasswordRulesPassed(nova) && conferem && !igualAtual && !caractereInvalido

  const salvar = async () => {
    if (!valido || salvando) return
    setSalvando(true)
    setErro(null)
    try {
      const dados = { novaSenha: nova, confirmarSenha: confirmar }
      if (definindo) await perfilService.definirSenha(dados)
      else await perfilService.trocarSenha({ ...dados, senhaAtual: atual })
      toast.success(definindo ? 'Senha criada' : 'Senha trocada. Saí dos outros aparelhos')
      await onDone()
      onClose()
    } catch (falha) {
      setErro(mensagemDeErro(falha))
      setSalvando(false)
    }
  }

  return (
    <ProfileModal
      onClose={onClose}
      erro={erro}
      onSubmit={salvar}
      titulo={definindo ? 'Criar senha' : 'Trocar senha'}
      cor="roxo"
      desenho={<Escudo />}
      subtitulo={definindo ? 'Pra entrar também com email e senha.' : 'Usa uma que você não usa em outro lugar.'}
      rodape={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={salvando} disabled={!valido}>
            {definindo ? 'Criar senha' : 'Trocar senha'}
          </Button>
        </>
      }
    >
      {definindo ? null : (
        <InputPassword
          label="Senha atual"
          value={atual}
          onChange={(e) => setAtual(e.target.value)}
          autoComplete="current-password"
        />
      )}
      <div>
        <InputPassword
          label="Nova senha"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          autoComplete="new-password"
          error={
            caractereInvalido
              ? SO_ESTES_SIMBOLOS
              : igualAtual
                ? 'A nova senha precisa ser diferente da atual.'
                : undefined
          }
        />
        <PasswordStrengthBar password={nova} />
      </div>
      <div>
        <InputPassword
          label="Confirmar nova senha"
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          autoComplete="new-password"
          error={confirmar && !conferem ? 'As duas não tão iguais.' : undefined}
        />
        {conferem ? <p className="senha-ok">As duas tão iguais</p> : null}
      </div>
      <PasswordRulesChecklist password={nova} />
      {definindo ? null : (
        <p className="ds-dica">
          {perfil.senhaAlteradaEm ? `Você trocou em ${formatarData(perfil.senhaAlteradaEm)}. ` : ''}
          Ao trocar, eu saio dos outros aparelhos.
        </p>
      )}
    </ProfileModal>
  )
}
