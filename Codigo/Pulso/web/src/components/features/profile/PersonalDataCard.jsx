import { useState } from 'react'
import { Lock, UserRound } from 'lucide-react'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { MODOS_USO, mensagemDeErro } from '@/utils/modoUso.js'
import { ProfileCard } from './ProfileCard.jsx'

export function PersonalDataCard({ perfil, onChange }) {
  const toast = useToast()
  const [nome, setNome] = useState(perfil.nome)
  const [telefone, setTelefone] = useState(perfil.telefone ?? '')
  const [modoUso, setModoUso] = useState(perfil.modoUso)
  const [salvando, setSalvando] = useState(false)

  const nomeInvalido = nome.trim().length < 3
  const mudou = nome.trim() !== perfil.nome || telefone.trim() !== (perfil.telefone ?? '') || modoUso !== perfil.modoUso

  const salvar = async (event) => {
    event.preventDefault()
    if (!mudou || nomeInvalido) return
    setSalvando(true)
    try {
      const novo = await perfilService.atualizarPerfil({ nome: nome.trim(), telefone: telefone.trim() || null, modoUso })
      await onChange(novo)
      setNome(novo.nome)
      setTelefone(novo.telefone ?? '')
      toast.success('Dados salvos.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <ProfileCard titulo="Dados pessoais" icone={UserRound}>
      <form className="profile-form" onSubmit={salvar} noValidate>
        <InputText
          label="Nome completo"
          value={nome}
          onChange={(event) => setNome(event.target.value)}
          error={nomeInvalido ? 'Nome deve ter no mínimo 3 caracteres' : undefined}
          maxLength={120}
        />
        <InputText label="Email" value={perfil.email} disabled rightIcon={<Lock size={16} />} helperText="O email não pode ser alterado." />
        <InputText
          label="Telefone (opcional)"
          type="tel"
          placeholder="(31) 99999-9999"
          value={telefone}
          onChange={(event) => setTelefone(event.target.value.replace(/[^\d\s()+-]/g, ''))}
          maxLength={20}
        />
        <div>
          <Select label="Modo de uso" options={MODOS_USO} value={modoUso} onChange={setModoUso} />
          <p className="profile-hint">{MODOS_USO.find((modo) => modo.value === modoUso)?.ajuda}</p>
        </div>
        <Button type="submit" loading={salvando} disabled={!mudou || nomeInvalido}>
          Salvar alterações
        </Button>
      </form>
    </ProfileCard>
  )
}
