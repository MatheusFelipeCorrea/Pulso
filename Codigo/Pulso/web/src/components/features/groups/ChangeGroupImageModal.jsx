import { useEffect, useState } from 'react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Fotos } from '@/components/illustrations/desenhos/Fotos.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { EscolherFoto } from '@/components/tela/EscolherFoto.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { useFotoPrevia } from '@/hooks/useFotoPrevia.js'
import { isHttpUrl } from '@/utils/safeExternalUrl.js'
import { aparenciaDoGrupo } from './aparencia.js'

export function ChangeGroupImageModal({ open, onClose, grupo, onSubmit, loading }) {
  const salva = grupo?.urlImagem ?? ''
  // foto enviada pelo Pulso não é um link para a pessoa editar
  const linkSalvo = salva.includes('/api/uploads/') ? '' : salva
  const [link, setLink] = useState('')
  const [arquivo, setArquivo] = useState(null)
  const [semFoto, setSemFoto] = useState(false)
  const [error, setError] = useState('')
  const previa = useFotoPrevia(arquivo)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa do que está salvo
    setLink(linkSalvo)
    setArquivo(null)
    setSemFoto(false)
    setError('')
  }, [open, linkSalvo])

  if (!grupo) return null

  const novoLink = link.trim()
  const atual = semFoto ? null : (previa ?? (novoLink || salva || null))
  const { cena, foto } = aparenciaDoGrupo({ ...grupo, urlImagem: null })
  const mudou = Boolean(arquivo) || semFoto || novoLink !== linkSalvo

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!arquivo && !semFoto && novoLink && !isHttpUrl(novoLink)) {
      setError('O link precisa começar com http:// ou https://.')
      return
    }
    setError('')
    try {
      await onSubmit?.(arquivo ? { file: arquivo } : { urlImagem: semFoto ? null : novoLink || null })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui trocar a foto.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="lg"
      capa={{ titulo: 'Foto do grupo', texto: 'Todo mundo do grupo vê.', cor: 'ciano', desenho: <Fotos /> }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading} disabled={!mudou}>
              Salvar foto
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <Cartaz as="div" claro cena={cena} foto={atual ?? foto} nome={grupo.nome} />
          <div className="com-previa__campos">
            <EscolherFoto
              dica={
                grupo.viagem
                  ? 'Sem foto aparece a paisagem da viagem.'
                  : 'Sem foto aparece uma paisagem que combina com o nome.'
              }
              temFoto={Boolean(atual)}
              onEscolher={(file) => {
                setArquivo(file)
                setSemFoto(false)
              }}
              onTirar={() => {
                setArquivo(null)
                setLink('')
                setSemFoto(true)
              }}
            />
            <InputText
              label="Ou o link de uma foto"
              value={link}
              onChange={(e) => {
                setLink(e.target.value)
                setSemFoto(false)
              }}
              placeholder="https://"
              type="url"
              disabled={Boolean(arquivo)}
            />
          </div>
        </div>
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
