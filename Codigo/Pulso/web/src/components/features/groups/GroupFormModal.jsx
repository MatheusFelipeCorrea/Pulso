import { useEffect, useState } from 'react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Pessoas } from '@/components/illustrations/desenhos/Pessoas.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { EscolherFoto } from '@/components/tela/EscolherFoto.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { useFotoPrevia } from '@/hooks/useFotoPrevia.js'
import { aparenciaDoGrupo } from './aparencia.js'

/** Criar um grupo ou mudar nome e descrição de um que já existe. */
export function GroupFormModal({ open, onClose, onSubmit, grupo = null, loading }) {
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [arquivo, setArquivo] = useState(null)
  const [error, setError] = useState('')
  const previa = useFotoPrevia(arquivo)
  const isEdit = Boolean(grupo)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copia o grupo para o formulário ao abrir
    setNome(grupo?.nome ?? '')
    setDescricao(grupo?.descricao ?? '')
    setArquivo(null)
    setError('')
  }, [open, grupo])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!nome.trim()) {
      setError('Dá um nome pro grupo.')
      return
    }
    setError('')
    try {
      await onSubmit?.({
        nome: nome.trim(),
        descricao: descricao.trim() || null,
        ...(isEdit ? {} : { imagemFile: arquivo }),
      })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar o grupo.')
    }
  }

  const { cena, foto } = aparenciaDoGrupo({ ...grupo, nome })

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="lg"
      capa={{
        titulo: isEdit ? 'Editar grupo' : 'Novo grupo',
        texto: isEdit ? grupo.nome : 'Viagem, presente, fim de semana. Junta a galera e o dinheiro.',
        cor: 'roxo',
        desenho: <Pessoas />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Salvar alterações' : 'Criar grupo'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <Cartaz as="div" claro cena={cena} foto={previa ?? foto} nome={nome.trim() || 'Seu grupo'}>
            {descricao.trim() ? <p className="cartaz__dica">{descricao}</p> : null}
          </Cartaz>
          <div className="com-previa__campos">
            <InputText
              label="Nome do grupo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Chile 2027"
              maxLength={100}
            />
            <Textarea
              label="Pra que é"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Uma semana de neve em julho"
              maxLength={500}
              rows={3}
            />
            {isEdit ? null : (
              <EscolherFoto
                dica="Sem foto eu ponho uma paisagem que combina com o nome."
                temFoto={Boolean(arquivo)}
                onEscolher={setArquivo}
                onTirar={() => setArquivo(null)}
              />
            )}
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
