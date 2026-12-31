import { useEffect, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { calcProgressoMeta, roundMoney } from '@/utils/goalBalanceUtils.js'
import { aparenciaDaMeta, DesenhoDaMeta } from './goalIcons.jsx'

/** Valores prontos que cabem no que falta, sem repetir. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function atalhosDeAporte(meta) {
  const { valorRestante } = calcProgressoMeta(meta)
  const vistos = new Set()
  return [
    { nome: 'Pra chegar no prazo', valor: Number(meta?.valorMensalSugerido) },
    { nome: 'Igual ao último', valor: Number(meta?.aportes?.[0]?.valor) },
    { nome: 'Completar', valor: valorRestante },
  ].filter(({ valor }) => {
    if (!(valor > 0) || valor > valorRestante || vistos.has(valor)) return false
    vistos.add(valor)
    return true
  })
}

export function GoalContributionModal({ open, onClose, onSubmit, submitting = false, meta = null }) {
  const [valor, setValor] = useState(0)
  const [data, setData] = useState(new Date())
  const [error, setError] = useState('')
  const metaId = meta?.id

  useEffect(() => {
    if (!open || !metaId) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- limpa a janela ao abrir em outra meta
    setError('')
    setValor(0)
    setData(new Date())
  }, [open, metaId])

  if (!meta) return null

  const { valorAlvo, valorAtual, valorRestante } = calcProgressoMeta(meta)
  const passou = valor > valorRestante
  const novo = Math.min(valorAlvo, roundMoney(valorAtual + valor))
  const falta = roundMoney(valorAlvo - novo)
  const parte = valorAlvo > 0 ? (novo / valorAlvo) * 100 : 0

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!(valor > 0)) {
      setError('Diz quanto você vai guardar.')
      return
    }
    if (passou) return
    try {
      await onSubmit?.({ valor, data: data.toISOString() })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui guardar. Tenta de novo?')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: 'Guardar dinheiro',
        texto: 'Eu só anoto. Quem move o dinheiro é você, no banco.',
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
            <Button type="submit" loading={submitting} disabled={passou}>
              {valor > 0 && !passou ? `Guardar ${formatCurrency(valor)}` : 'Guardar'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <Cartaz
            as="div"
            {...aparenciaDaMeta(meta)}
            parte={parte}
            icone={<DesenhoDaMeta nome={meta.nome} size={18} />}
            nome={meta.nome}
            selo={`${Math.round(parte)}%`}
          >
            <div aria-live="polite">
              {falta > 0 ? (valor > 0 ? 'Vão faltar' : 'Faltam') : 'Com esse valor'}
              <strong className="cartaz__valor">{falta > 0 ? formatCurrency(falta) : 'você chega lá'}</strong>
              {formatCurrency(novo)} de {formatCurrency(valorAlvo)}
            </div>
          </Cartaz>
          <div className="com-previa__campos">
            <InputMoney
              label="Quanto vai guardar"
              size="large"
              value={valor}
              onChange={setValor}
              error={
                passou
                  ? `Faltam só ${formatCurrency(valorRestante)} pra essa meta. Diminui o valor.`
                  : error || undefined
              }
            />
            <div className="ds-chips" role="group" aria-label="Valores prontos">
              {atalhosDeAporte(meta).map((a) => (
                <button
                  key={a.nome}
                  type="button"
                  className={`ds-chip${valor === a.valor ? ' ds-chip--ativo' : ''}`}
                  aria-pressed={valor === a.valor}
                  onClick={() => setValor(a.valor)}
                >
                  {a.nome} {formatCurrency(a.valor)}
                </button>
              ))}
            </div>
            <DatePicker label="Quando" value={data} onChange={setData} maxDate={new Date()} />
          </div>
        </div>
      </CorpoDaJanela>
    </Modal>
  )
}
