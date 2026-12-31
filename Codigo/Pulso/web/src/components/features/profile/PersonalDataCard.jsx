import { useState } from 'react'
import { BriefcaseBusiness, GraduationCap, Store, UserRound } from 'lucide-react'
import { useToast } from '@/design-system/components'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Pergunta } from '@/components/tela/Janela.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import * as perfilService from '@/services/perfilService.js'
import { MODOS_USO, mensagemDeErro } from '@/utils/modoUso.js'

const ICONES = { ESTAGIARIO: GraduationCap, CLT: BriefcaseBusiness, PJ: Store, PESSOA_FISICA: UserRound }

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
      const novo = await perfilService.atualizarPerfil({
        nome: nome.trim(),
        telefone: telefone.trim() || null,
        modoUso,
      })
      await onChange(novo)
      setNome(novo.nome)
      setTelefone(novo.telefone ?? '')
      toast.success('Salvo')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Quadro titulo="Seus dados" as="form" onSubmit={salvar} noValidate>
      <InputText
        label="Nome completo"
        value={nome}
        onChange={(event) => setNome(event.target.value)}
        error={nomeInvalido ? 'O nome precisa de pelo menos 3 letras.' : undefined}
        maxLength={120}
        autoComplete="name"
      />
      <InputText label="Email" value={perfil.email} disabled helperText="O email não muda, é ele que abre sua conta." />
      <InputText
        label="Telefone, se quiser"
        type="tel"
        placeholder="(31) 99999-9999"
        value={telefone}
        onChange={(event) => setTelefone(event.target.value.replace(/[^\d\s()+-]/g, ''))}
        maxLength={20}
        autoComplete="tel"
      />
      <Pergunta titulo="Como você trabalha" dica="Muda o que aparece pra você. O que já tá anotado continua guardado.">
        <div className="modos" role="group" aria-label="Como você trabalha">
          {MODOS_USO.map(({ value, label, ajuda }) => {
            const Icone = ICONES[value] ?? UserRound
            return (
              <button
                key={value}
                type="button"
                className="modo"
                aria-pressed={modoUso === value}
                onClick={() => setModoUso(value)}
              >
                <Tile estilo={modoUso === value ? 'cheio' : 'suave'}>
                  <Icone size={19} />
                </Tile>
                <strong>{label}</strong>
                <span>{ajuda}</span>
              </button>
            )
          })}
        </div>
      </Pergunta>
      <Button type="submit" loading={salvando} disabled={!mudou || nomeInvalido}>
        Salvar alterações
      </Button>
    </Quadro>
  )
}
