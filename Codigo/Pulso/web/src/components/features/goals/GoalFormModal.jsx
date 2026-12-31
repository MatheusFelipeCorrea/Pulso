import { useEffect, useState } from 'react'
import { addMonths, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import {
  calcMesesAtePrazo,
  calcValorMensalSugerido,
  calcValorSemanalSugerido,
  inferirTipoMeta,
} from '@/utils/goalBalanceUtils.js'
import { datesIguais } from '@/utils/dateRangeFilterUtils.js'
import * as metaService from '@/services/metaService.js'
import { aparenciaDaMeta, DesenhoDaMeta, GoalIcon } from './goalIcons.jsx'

const PRONTAS = [
  { nome: 'Reserva de emergência', dica: 'Pelos seus gastos', reserva: true },
  { nome: 'Viagem', valor: 3000, meses: 10 },
  { nome: 'Notebook', valor: 4500, meses: 12 },
  { nome: 'Presente', valor: 300, meses: 3 },
  { nome: 'Entrada do carro', valor: 15000, meses: 24 },
  { nome: 'Curso', valor: 1500, meses: 8 },
  { nome: 'Casa nova', valor: 8000, meses: 18 },
]
const PRAZOS = [3, 6, 12, 24]
const nomeDoPrazo = (m) => (m < 12 ? `${m} meses` : m === 12 ? '1 ano' : `${m / 12} anos`)
const vazio = () => ({ nome: '', valorAlvo: 0, prazo: null, tipo: null, descricao: '' })

function Guardados({ meta, onExcluir, excluindoId }) {
  const aportes = meta?.aportes ?? []
  if (!aportes.length) return null
  return (
    <Pergunta
      titulo="O que você já guardou"
      dica={
        meta.status === 'CONCLUIDA'
          ? 'Lançou algum por engano? Tira ele daqui e a meta será reaberta automaticamente.'
          : 'Tirar um valor daqui devolve o que falta na meta.'
      }
    >
      <ul className="meta-guardados">
        {aportes.map((a) => (
          <li key={a.id}>
            <span>
              <b>{formatCurrency(Number(a.valor))}</b>
              {format(parseISO(a.data), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </span>
            <IconButton
              variant="ghost"
              ariaLabel={`Remover aporte de ${formatCurrency(Number(a.valor))}`}
              icon={<Trash2 size={18} />}
              loading={excluindoId === a.id}
              disabled={Boolean(excluindoId)}
              onClick={() => onExcluir?.(a)}
            />
          </li>
        ))}
      </ul>
    </Pergunta>
  )
}

export function GoalFormModal({
  open,
  onClose,
  onSubmit,
  onDelete,
  onDeleteAporte,
  deletingAporteId = null,
  submitting = false,
  deleting = false,
  meta = null,
}) {
  const [form, setForm] = useState(vazio)
  const [error, setError] = useState('')
  const [buscandoReserva, setBuscandoReserva] = useState(false)
  const [reserva, setReserva] = useState(null)
  const isEdit = Boolean(meta)
  // meta realizada abre só para corrigir o que foi guardado; ao tirar um valor ela reabre (PULSO-TASK-201)
  const feita = meta?.status === 'CONCLUIDA'
  const mudar = (campos) => setForm((f) => ({ ...f, ...campos }))

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copia a meta para o formulário ao abrir
    setError('')
    setReserva(null)
    setForm(
      meta
        ? {
            nome: meta.nome ?? '',
            valorAlvo: Number(meta.valorAlvo) || 0,
            prazo: meta.prazo ? new Date(meta.prazo) : null,
            tipo: meta.tipo ?? 'CURTO_PRAZO',
            descricao: meta.descricao ?? '',
          }
        : vazio()
    )
  }, [open, meta])

  const mudarPrazo = (prazo) => mudar({ prazo, ...(prazo ? { tipo: inferirTipoMeta(prazo.toISOString()) } : {}) })

  const usarPronta = async (p) => {
    setError('')
    setReserva(null)
    if (!p.reserva) {
      mudar({ nome: p.nome, valorAlvo: p.valor, descricao: '' })
      mudarPrazo(addMonths(new Date(), p.meses))
      return
    }
    setBuscandoReserva(true)
    try {
      const sugestao = await metaService.sugerirReservaEmergencia()
      mudar({
        nome: p.nome,
        valorAlvo: Number(sugestao.valorSugerido) || 0,
        descricao: 'Dinheiro pra imprevistos.',
      })
      mudarPrazo(addMonths(new Date(), 12))
      setReserva(sugestao)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui calcular a reserva. Preenche o valor você mesmo.')
    } finally {
      setBuscandoReserva(false)
    }
  }

  const prazoIso = form.prazo?.toISOString()
  const porMes =
    prazoIso && form.valorAlvo ? calcValorMensalSugerido(form.valorAlvo, meta?.valorAtual ?? 0, prazoIso) : 0
  const meses = prazoIso ? calcMesesAtePrazo(prazoIso) : null
  const prazoPronto = PRAZOS.find((m) => form.prazo && datesIguais(form.prazo, addMonths(new Date(), m)))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (feita) return
    if (!form.nome.trim()) return setError('Dá um nome pra essa meta.')
    if (!(form.valorAlvo > 0)) return setError('Diz quanto você quer juntar.')
    if (!form.prazo) return setError('Escolhe até quando você quer chegar lá.')

    const payload = {
      nome: form.nome.trim(),
      valorAlvo: form.valorAlvo,
      prazo: prazoIso,
      tipo: form.tipo || inferirTipoMeta(prazoIso),
      descricao: form.descricao.trim() || null,
    }
    // a API exige prazo futuro quando ele vai: meta vencida salva o resto sem trocar a data (PULSO-TASK-201)
    if (isEdit && meta?.prazo && datesIguais(form.prazo, new Date(meta.prazo))) delete payload.prazo

    try {
      await onSubmit?.(payload)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar a meta.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: feita ? 'Meta concluída' : isEdit ? 'Editar meta' : 'Nova meta',
        texto: feita ? 'Você juntou tudo.' : 'Diz o que você quer que eu faço a conta.',
        cor: 'indigo',
        desenho: <Potes />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            {isEdit ? (
              <Button
                type="button"
                variant="ghost"
                leftIcon={<Trash2 size={18} />}
                loading={deleting}
                onClick={() => onDelete?.(meta)}
              >
                Excluir
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={onClose}>
              {feita ? 'Fechar' : 'Cancelar'}
            </Button>
            {feita ? null : (
              <Button type="submit" loading={submitting}>
                {isEdit ? 'Salvar alterações' : 'Criar meta'}
              </Button>
            )}
          </>
        }
      >
        {isEdit ? null : (
          <ul className="meta-prontas" aria-label="Ideias de meta">
            {PRONTAS.map((p) => (
              <li key={p.nome}>
                <button type="button" onClick={() => usarPronta(p)} disabled={buscandoReserva}>
                  <GoalIcon nome={p.nome} />
                  <span>
                    {p.nome}
                    <small>
                      {p.reserva && buscandoReserva
                        ? 'Calculando'
                        : (p.dica ?? `${formatCurrency(p.valor)}, ${nomeDoPrazo(p.meses)}`)}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="com-previa">
          <Cartaz
            as="div"
            {...aparenciaDaMeta(meta ? { ...meta, nome: form.nome } : { nome: form.nome, id: 'nova' })}
            icone={<DesenhoDaMeta nome={form.nome} size={18} />}
            nome={form.nome.trim() || 'Sua meta'}
          >
            <div data-testid="goal-form-preview-semanal" aria-live="polite">
              {porMes > 0 ? (
                <>
                  Guardando por mês
                  <strong className="cartaz__valor">{formatCurrency(porMes)}</strong>
                  uns {formatCurrency(calcValorSemanalSugerido(porMes))} por semana, durante {meses}{' '}
                  {meses === 1 ? 'mês' : 'meses'}
                </>
              ) : feita ? (
                <strong className="cartaz__valor">{formatCurrency(form.valorAlvo)}</strong>
              ) : (
                'Com o valor e o prazo eu te digo quanto guardar por mês.'
              )}
            </div>
          </Cartaz>
          <div className="com-previa__campos">
            <InputText
              label="Nome da meta"
              value={form.nome}
              onChange={(event) => mudar({ nome: event.target.value })}
              placeholder="Setup do quarto"
              maxLength={100}
              disabled={feita}
            />
            <InputMoney
              label="Quanto custa"
              size="large"
              value={form.valorAlvo}
              onChange={(valorAlvo) => mudar({ valorAlvo })}
              disabled={feita}
              helperText={
                reserva
                  ? `${reserva.meses} meses dos seus gastos, que dão ${formatCurrency(Number(reserva.mediaGastoMensal))} por mês em média.`
                  : undefined
              }
            />
            <DatePicker
              label="Pra quando"
              value={form.prazo}
              onChange={mudarPrazo}
              minDate={new Date()}
              placeholder="Escolher o dia"
              disabled={feita}
            />
            {feita ? null : (
              <>
                <Chips
                  aria-label="Prazos prontos"
                  value={prazoPronto}
                  onChange={(m) => mudarPrazo(addMonths(new Date(), m))}
                  options={PRAZOS.map((m) => ({ value: m, label: nomeDoPrazo(m) }))}
                />
                <Pergunta titulo="Que tipo de meta é?" dica="Escolho pelo prazo, mas você pode trocar.">
                  <Chips
                    aria-label="Tipo de meta"
                    value={form.tipo}
                    onChange={(tipo) => mudar({ tipo })}
                    options={[
                      { value: 'CURTO_PRAZO', label: 'Curto prazo, até 6 meses' },
                      { value: 'LONGO_PRAZO', label: 'Longo prazo' },
                    ]}
                  />
                </Pergunta>
              </>
            )}
            <Textarea
              label="Anotação"
              value={form.descricao}
              onChange={(event) => mudar({ descricao: event.target.value })}
              placeholder="Se quiser, conta por que ela importa"
              maxLength={200}
              rows={2}
              disabled={feita}
            />
            {isEdit ? <Guardados meta={meta} onExcluir={onDeleteAporte} excluindoId={deletingAporteId} /> : null}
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
