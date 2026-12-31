import { useEffect, useRef, useState } from 'react'
import { Camera, Flame, Medal, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useToast } from '@/design-system/components'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { obterResumo } from '@/services/gamificationService.js'
import * as perfilService from '@/services/perfilService.js'
import { FOTO_ACEITA, recusarFoto } from '@/utils/imagemEscolhida.js'
import { MODOS_USO, mensagemDeErro } from '@/utils/modoUso.js'

/** Números do jogo. Some quando ele tá desligado ou a busca falha. */
function Placar() {
  const [resumo, setResumo] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    obterResumo({ signal: controller.signal })
      .then(setResumo)
      .catch(() => {})
    return () => controller.abort()
  }, [])
  if (!resumo || resumo.ativa === false) return null

  const dias = resumo.streak?.atual ?? 0
  const itens = [
    { Icone: Medal, valor: resumo.xp?.elo?.rotulo ?? 'Sem elo', nome: 'seu elo' },
    { Icone: Flame, valor: `${dias} ${dias === 1 ? 'dia' : 'dias'}`, nome: 'em sequência' },
    {
      Icone: Trophy,
      valor: `${resumo.conquistas?.desbloqueadas ?? 0} de ${resumo.conquistas?.total ?? 0}`,
      nome: 'conquistas',
    },
  ]
  return (
    <Link
      to="/achievements"
      className="perfil-placar"
      aria-label={`Ver conquistas. ${itens.map((i) => `${i.valor} ${i.nome}`).join(', ')}`}
    >
      {itens.map(({ Icone, valor, nome }) => (
        <span key={nome}>
          <Icone size={20} aria-hidden="true" />
          <strong>{valor}</strong>
          {nome}
        </span>
      ))}
    </Link>
  )
}

export function ProfileHero({ perfil, onChange }) {
  const campo = useRef(null)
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
    const motivo = recusarFoto(arquivo)
    if (motivo) toast.error(motivo)
    else executar(() => perfilService.enviarFoto(arquivo), 'Foto trocada')
  }

  const desde = new Date(perfil.membroDesde).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  const modo = MODOS_USO.find((m) => m.value === perfil.modoUso)?.label

  return (
    <section className="heroi perfil-heroi" aria-label="Você">
      <div className="perfil-foto">
        <Avatar
          key={perfil.urlAvatar ?? 'sem-foto'}
          src={perfil.urlAvatar}
          name={perfil.nome}
          size="xl"
          fallback="color"
        />
        <Tooltip content="Trocar foto" bare>
          <IconButton
            size="sm"
            variant="secondary"
            className="perfil-foto__trocar"
            ariaLabel="Trocar foto de perfil"
            icon={<Camera size={18} />}
            loading={enviando}
            onClick={() => campo.current?.click()}
          />
        </Tooltip>
        {perfil.urlAvatar ? (
          <Tooltip content="Tirar foto" bare>
            <IconButton
              size="sm"
              variant="secondary"
              className="perfil-foto__tirar"
              ariaLabel="Tirar foto de perfil"
              icon={<X size={18} />}
              disabled={enviando}
              onClick={() => executar(perfilService.removerFoto, 'Tirei a foto')}
            />
          </Tooltip>
        ) : null}
        <input ref={campo} type="file" accept={FOTO_ACEITA} hidden onChange={aoEscolher} data-testid="foto-input" />
      </div>
      <div className="perfil-heroi__nome">
        <h2>{perfil.nome}</h2>
        <p>{perfil.email}</p>
        <p>
          {modo ? `${modo}, no` : 'No'} Pulso desde {desde}
        </p>
      </div>
      <Placar />
    </section>
  )
}
