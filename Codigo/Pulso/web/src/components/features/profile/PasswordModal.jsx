import { useState } from 'react'
import { Info } from 'lucide-react'
import { InputPassword } from '@/design-system/components/inputs/InputPassword/InputPassword.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import { PasswordRulesChecklist, PasswordStrengthBar } from '@/components/auth/PasswordStrengthHints.jsx'
import { allPasswordRulesPassed } from '@/utils/passwordStrength.js'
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
  const caractereInvalido = /[^A-Za-z\d@$!%*?&#]/.test(nova)
  const valido = (definindo || Boolean(atual)) && allPasswordRulesPassed(nova) && conferem && !igualAtual && !caractereInvalido

  const salvar = async () => {
    if (!valido || salvando) return
    setSalvando(true)
    setErro(null)
    try {
      const dados = { novaSenha: nova, confirmarSenha: confirmar }
      if (definindo) await perfilService.definirSenha(dados)
      else await perfilService.trocarSenha({ ...dados, senhaAtual: atual })
      toast.success(definindo ? 'Senha definida.' : 'Senha alterada. Os outros aparelhos foram desconectados.')
      await onDone()
      onClose()
    } catch (falha) {
      setErro(mensagemDeErro(falha))
      setSalvando(false)
    }
  }

  return (
    <ProfileModal
      isOpen
      onClose={onClose}
      onSubmit={salvar}
      titulo={definindo ? 'Definir senha' : 'Alterar senha'}
      cor="roxo"
      desenho={<Escudo />}
      subtitulo={definindo ? 'Para entrar também com email e senha.' : 'Escolha uma senha que você não usa em outro lugar.'}
      rodape={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={salvando} disabled={!valido}>
            {definindo ? 'Definir senha' : 'Alterar senha'}
          </Button>
        </>
      }
    >
      {definindo ? null : (
        <InputPassword label="Senha atual" value={atual} onChange={(e) => setAtual(e.target.value)} autoComplete="current-password" />
      )}
      <div>
        <InputPassword
          label="Nova senha"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          autoComplete="new-password"
          error={
            caractereInvalido
              ? 'Use só letras sem acento, números e @$!%*?&#.'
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
          error={confirmar && !conferem ? 'As senhas não conferem.' : undefined}
        />
        {conferem ? <p className="profile-ok">As senhas coincidem</p> : null}
      </div>
      <PasswordRulesChecklist password={nova} />
      {definindo ? null : (
        <p className="profile-info">
          <Info size={16} aria-hidden />
          <span>
            {perfil.senhaAlteradaEm ? `Última alteração: ${formatarData(perfil.senhaAlteradaEm)}. ` : ''}
            Ao alterar, você será desconectado dos outros dispositivos.
          </span>
        </p>
      )}
      {erro ? (
        <p className="profile-erro" role="alert">
          {erro}
        </p>
      ) : null}
    </ProfileModal>
  )
}
