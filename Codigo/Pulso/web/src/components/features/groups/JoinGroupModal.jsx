import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { AvatarGroup } from '@/design-system/components/data-display/Avatar/AvatarGroup.jsx'
import * as grupoService from '@/services/grupoService.js'
import {
  codigoGrupoCompleto,
  codigoGrupoParcial,
  formatarCodigoGrupoInput,
  normalizarCodigoGrupo,
} from '@/utils/groupInvite.js'
import { limparNomeGrupoMembro } from '@/utils/groupFormat.js'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { aparenciaDoGrupo, quantasPessoas } from './aparencia.js'
import { Pessoas } from '@/components/illustrations/desenhos/Pessoas.jsx'

/** idle | partial | searching | found | error | already_member */
function resolveJoinState({ codigo, loading, preview, error, searched }) {
  if (loading) return 'searching'
  if (error && searched) return 'error'
  if (preview?.jaMembro) return 'already_member'
  if (preview && searched) return 'found'
  if (codigoGrupoParcial(codigo)) return 'partial'
  return 'idle'
}

export function JoinGroupModal({ open, onClose, initialCodigo = '', onJoined }) {
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState('')
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const seed = formatarCodigoGrupoInput(initialCodigo || '')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setCodigo(seed)
    setPreview(null)
    setError('')
    setSearched(false)
    setLoading(false)
    setJoining(false)
  }, [open, initialCodigo])

  const fetchPreview = useCallback(async (value) => {
    const normalized = normalizarCodigoGrupo(value)
    if (!codigoGrupoCompleto(normalized)) {
      setPreview(null)
      setError('')
      setSearched(false)
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    setSearched(false)

    try {
      const data = await grupoService.previewGrupoPorCodigo(normalized)
      setPreview(data)
      setSearched(true)
    } catch (err) {
      setPreview(null)
      setError(err.response?.data?.message ?? 'Não achei nenhum grupo com esse código')
      setSearched(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined

    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!codigoGrupoCompleto(codigo)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
      setPreview(null)
      setError('')
      setSearched(false)
      setLoading(false)
      return undefined
    }

    debounceRef.current = setTimeout(() => {
      fetchPreview(codigo)
    }, 450)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [codigo, open, fetchPreview])

  const state = resolveJoinState({ codigo, loading, preview, error, searched })

  const handleChange = (event) => {
    setCodigo(formatarCodigoGrupoInput(event.target.value))
  }

  const handleJoin = async () => {
    if (state === 'already_member' && preview?.id) {
      onClose?.()
      navigate(`/groups/${preview.id}`)
      return
    }

    if (!preview || !codigoGrupoCompleto(codigo)) return

    setJoining(true)
    try {
      const grupo = await grupoService.entrarNoGrupo(codigo)
      onJoined?.(grupo)
      onClose?.()
      navigate(`/groups/${grupo.id}`)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui entrar no grupo')
      setSearched(true)
    } finally {
      setJoining(false)
    }
  }

  const primaryDisabled =
    joining || loading || state === 'idle' || state === 'partial' || state === 'error' || state === 'searching'

  const primaryLabel =
    state === 'already_member' ? 'Ir para o grupo' : state === 'found' ? 'Entrar neste grupo' : 'Entrar'

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{ titulo: 'Entrar com código', texto: 'Quem te chamou tem o código.', cor: 'indigo', desenho: <Pessoas /> }}
    >
      <CorpoDaJanela
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={joining}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleJoin}
              loading={joining}
              disabled={primaryDisabled && state !== 'already_member'}
            >
              {primaryLabel}
            </Button>
          </>
        }
      >
        <InputText
          label="Código do grupo"
          value={codigo}
          onChange={handleChange}
          placeholder="PULSO-XXXXXXXX"
          error={state === 'error' ? error : undefined}
          helperText={
            state === 'partial'
              ? 'Falta um pedaço do código.'
              : state === 'searching'
                ? 'Procurando o grupo.'
                : undefined
          }
          autoFocus
        />
        {(state === 'found' || state === 'already_member') && preview ? (
          <>
            <Cartaz as="div" claro cena={aparenciaDoGrupo(preview).cena} nome={preview.nome}>
              <div className="grupo-gente">
                <AvatarGroup
                  avatars={(preview.membrosPreview ?? []).map((m) => ({
                    id: m.id,
                    name: limparNomeGrupoMembro(m.nome),
                    src: m.urlAvatar,
                  }))}
                  max={4}
                  size="sm"
                />
                <span>{quantasPessoas(preview.quantidadeMembros)}</span>
              </div>
              {preview.criador ? (
                <p className="cartaz__dica">Criado por {limparNomeGrupoMembro(preview.criador.nome)}</p>
              ) : null}
            </Cartaz>
            {state === 'already_member' ? (
              <p className="nota-solta" role="status">
                Você já faz parte deste grupo
              </p>
            ) : null}
          </>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
