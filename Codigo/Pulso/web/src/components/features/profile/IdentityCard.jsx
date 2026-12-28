import { useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import { PulsoBadge } from '@/components/badges/PulsoBadge.jsx'
import { badgeKindFromModoUso } from '@/components/badges/enumMappers'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'

const TIPOS = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 2 * 1024 * 1024

export function IdentityCard({ perfil, onChange }) {
  const inputRef = useRef(null)
  const toast = useToast()
  const [enviando, setEnviando] = useState(false)

  const executar = async (acao, sucesso) => {
    setEnviando(true)
    try {
      await onChange(await acao())
      toast.success(sucesso)
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setEnviando(false)
    }
  }

  const aoEscolher = (event) => {
    const arquivo = event.target.files?.[0]
    event.target.value = ''
    if (!arquivo) return
    if (!TIPOS.includes(arquivo.type) || arquivo.size > MAX_BYTES) {
      toast.error('Use uma imagem JPG, PNG ou WEBP de até 2 MB.')
      return
    }
    executar(() => perfilService.enviarFoto(arquivo), 'Foto atualizada.')
  }

  const desde = new Date(perfil.membroDesde).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <section className="profile-card profile-identity">
      <div className="profile-identity__photo">
        <Avatar key={perfil.urlAvatar ?? 'sem-foto'} src={perfil.urlAvatar} name={perfil.nome} size="xl" fallback="color" />
        <button
          type="button"
          className="profile-identity__camera"
          aria-label="Trocar foto de perfil"
          onClick={() => inputRef.current?.click()}
          disabled={enviando}
        >
          <Camera size={16} />
        </button>
        <input ref={inputRef} type="file" accept={TIPOS.join(',')} hidden onChange={aoEscolher} data-testid="foto-input" />
      </div>
      <div className="profile-identity__info">
        <h2>{perfil.nome}</h2>
        <p>{perfil.email}</p>
        <div className="profile-identity__meta">
          <PulsoBadge kind={badgeKindFromModoUso(perfil.modoUso) ?? 'perfil.clt'} size="md" />
          <span>Membro desde {desde}</span>
          <span>{perfil.googleConectado ? 'Conta Google conectada' : 'Acesso por email e senha'}</span>
        </div>
        {perfil.urlAvatar ? (
          <Button
            variant="ghost"
            size="sm"
            loading={enviando}
            onClick={() => executar(perfilService.removerFoto, 'Foto removida.')}
          >
            Remover foto
          </Button>
        ) : null}
      </div>
    </section>
  )
}
