import { useEffect, useState } from 'react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { DesenhoDaMeta } from '@/components/features/goals/goalIcons.jsx'
import { PotesTroca } from '@/components/illustrations/desenhos/PotesTroca.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { mergeMetaAportes } from '@/utils/groupDetailUtils.js'
import { aparenciaDoGrupo } from './aparencia.js'

const NENHUMA = []

export function GroupContributionModal({
  open,
  onClose,
  onSubmit,
  grupo,
  metasAtivas = NENHUMA,
  selectedMetaId,
  onMetaChange,
  loading,
}) {
  const [valor, setValor] = useState(0)
  const [data, setData] = useState(new Date())
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa limpo
    setValor(0)
    setData(new Date())
    setError('')
  }, [open])

  const meta = metasAtivas.find((m) => m.id === selectedMetaId) ?? metasAtivas[0] ?? grupo?.meta
  if (!grupo || !meta) return null

  const alvo = Number(meta.valorAlvo ?? 0)
  const junto = Number(meta.valorAtual ?? 0) + valor
  const falta = Math.max(0, alvo - junto)
  const parte = alvo > 0 ? Math.min(100, (junto / alvo) * 100) : 0
  const meu = Number(mergeMetaAportes(meta, grupo.membros).find((a) => a.souEu)?.total ?? 0)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!(valor > 0)) {
      setError('Diz quanto você vai colocar.')
      return
    }
    try {
      await onSubmit?.({ valor, data: data.toISOString(), metaId: meta.id })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui anotar.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="lg"
      capa={{
        titulo: 'Colocar dinheiro',
        texto: 'Eu só anoto. Quem guarda o dinheiro são vocês.',
        cor: 'verde',
        desenho: <PotesTroca />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {valor > 0 ? `Colocar ${formatCurrency(valor)}` : 'Colocar'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <Cartaz
            as="div"
            {...aparenciaDoGrupo(grupo)}
            cor="verde"
            parte={parte}
            icone={<DesenhoDaMeta nome={meta.nome} size={18} />}
            nome={meta.nome}
            selo={`${Math.round(parte)}%`}
          >
            <div aria-live="polite">
              {falta > 0 ? 'Faltam pro grupo' : 'Com isso'}
              <strong className="cartaz__valor">{falta > 0 ? formatCurrency(falta) : 'vocês chegam lá'}</strong>
              {formatCurrency(junto)} de {formatCurrency(alvo)}
            </div>
          </Cartaz>
          <div className="com-previa__campos">
            {metasAtivas.length > 1 ? (
              <Pergunta titulo="Em qual meta?">
                <Chips
                  aria-label="Meta"
                  value={meta.id}
                  onChange={(id) => onMetaChange?.(id)}
                  options={metasAtivas.map((m) => ({ value: m.id, label: m.nome }))}
                />
              </Pergunta>
            ) : null}
            <InputMoney
              label="Quanto você vai colocar"
              size="large"
              value={valor}
              onChange={setValor}
              error={error || undefined}
              helperText={`Você já colocou ${formatCurrency(meu)}${valor > 0 ? `, vai pra ${formatCurrency(meu + valor)}` : ''}.`}
            />
            <DatePicker label="Quando" value={data} onChange={setData} maxDate={new Date()} />
          </div>
        </div>
      </CorpoDaJanela>
    </Modal>
  )
}
