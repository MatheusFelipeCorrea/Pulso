import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { quantasPessoas } from './aparencia.js'

const MAX_METAS = 5
const vazia = () => ({ nome: '', valorAlvo: 0, prazo: null, descricao: '' })
const comecou = (m) => Boolean(m.nome.trim() || m.valorAlvo > 0 || m.prazo)
const completa = (m) => Boolean(m.nome.trim() && m.valorAlvo > 0 && m.prazo)

export function CreateGroupGoalsModal({ open, onClose, onSubmit, grupo, loading, slotsRestantes = MAX_METAS }) {
  const [metas, setMetas] = useState([vazia()])
  const [error, setError] = useState('')
  const limite = Math.min(MAX_METAS, Math.max(1, slotsRestantes))

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa limpo
    setMetas([vazia()])
    setError('')
  }, [open])

  if (!grupo) return null

  const pessoas = grupo.quantidadeMembros ?? grupo.membros?.length ?? 1
  const total = metas.filter(completa).reduce((s, m) => s + m.valorAlvo, 0)
  const mudar = (i, campos) => setMetas((atual) => atual.map((m, j) => (j === i ? { ...m, ...campos } : m)))

  const handleSubmit = async (event) => {
    event.preventDefault()
    // meta pela metade não some calada: a pessoa completa ou tira
    if (!metas.some(completa) || metas.some((m) => comecou(m) && !completa(m))) {
      setError('Cada meta precisa de nome, valor e prazo.')
      return
    }
    setError('')
    try {
      await onSubmit?.(
        metas.filter(completa).map((m) => ({
          nome: m.nome.trim(),
          valorAlvo: m.valorAlvo,
          prazo: m.prazo.toISOString(),
          descricao: m.descricao.trim() || null,
        }))
      )
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui criar a meta.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: 'Meta do grupo',
        texto: `${grupo.nome}, ${quantasPessoas(pessoas)}`,
        cor: 'rosa',
        desenho: <Potes />,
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
              {metas.length > 1 ? 'Criar metas' : 'Criar meta'}
            </Button>
          </>
        }
      >
        {metas.map((meta, i) => (
          <fieldset key={i} className="grupo-meta-nova">
            {metas.length > 1 ? (
              <legend>
                {meta.nome.trim() || `Meta ${i + 1}`}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 size={16} />}
                  aria-label={`Tirar meta ${i + 1}`}
                  onClick={() => setMetas((atual) => atual.filter((_, j) => j !== i))}
                >
                  Tirar
                </Button>
              </legend>
            ) : null}
            <InputText
              label="Juntar pra quê?"
              value={meta.nome}
              onChange={(e) => mudar(i, { nome: e.target.value })}
              placeholder="Passagem e hotel"
              maxLength={100}
            />
            <div className="janela__dupla">
              <InputMoney label="Quanto" value={meta.valorAlvo} onChange={(valorAlvo) => mudar(i, { valorAlvo })} />
              <DatePicker
                label="Até quando"
                value={meta.prazo}
                onChange={(prazo) => mudar(i, { prazo })}
                minDate={new Date()}
                placeholder="Escolher o dia"
              />
            </div>
            <InputText
              label="Detalhes"
              value={meta.descricao}
              onChange={(e) => mudar(i, { descricao: e.target.value })}
              placeholder="Se quiser"
              maxLength={200}
            />
          </fieldset>
        ))}
        {metas.length < limite ? (
          <div>
            <Button
              type="button"
              variant="secondary"
              leftIcon={<Plus size={18} />}
              onClick={() => setMetas((atual) => [...atual, vazia()])}
            >
              Outra meta
            </Button>
          </div>
        ) : null}
        {total > 0 ? (
          <p className="gasto-total" aria-live="polite">
            Dividindo igual, dá pra cada um
            <strong>{formatCurrency(total / pessoas)}</strong>
            de {formatCurrency(total)}. Cada pessoa põe no seu ritmo.
          </p>
        ) : null}
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
