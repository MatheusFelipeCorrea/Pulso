import { useEffect, useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Acerto } from '@/components/illustrations/desenhos/Acerto.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { listarCategorias } from '@/services/categoryService.js'
import { parseDateOnly, toDateOnly } from '@/utils/dateOnly.js'
import {
  getPagador,
  mesmoNome,
  montarPayloadEdicaoDivisao,
  splitEqual,
  validarSomaPersonalizada,
} from '@/utils/expenseSplitUtils.js'
import { categoriaToSelectOption } from '@/utils/filterOptions.js'

const EU = '__organizador__'
const NINGUEM = []

const vazio = () => ({
  titulo: '',
  valorTotal: 0,
  data: new Date(),
  categoriaId: null,
  pagador: EU,
  outros: [],
  tipo: 'IGUAL',
  valores: {},
})

export function ExpenseSplitFormModal({
  open,
  onClose,
  onSubmit,
  submitting = false,
  divisao = null,
  conhecidos = NINGUEM,
}) {
  const [form, setForm] = useState(vazio)
  const [novo, setNovo] = useState('')
  const [error, setError] = useState('')
  const [categorias, setCategorias] = useState([])
  const isEdit = Boolean(divisao)
  const mudar = (campos) => setForm((f) => ({ ...f, ...campos }))

  useEffect(() => {
    if (!open) return
    listarCategorias('DESPESA')
      .then(setCategorias)
      .catch(() => setCategorias([]))
  }, [open])

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copia a divisão para o formulário ao abrir
    setError('')
    setNovo('')
    if (!divisao) {
      setForm(vazio())
      return
    }
    const pagador = getPagador(divisao)
    const participantes = divisao.participantes ?? []
    setForm({
      titulo: divisao.titulo,
      valorTotal: Number(divisao.valorTotal),
      data: parseDateOnly(divisao.data),
      categoriaId: null,
      pagador: !pagador || pagador.ehOrganizador ? EU : pagador.nome,
      outros: participantes.filter((p) => !p.ehOrganizador).map((p) => p.nome),
      tipo: divisao.tipo,
      valores: Object.fromEntries(participantes.map((p) => [p.ehOrganizador ? EU : p.nome, Number(p.valor)])),
    })
  }, [open, divisao])

  const opcoesDeCategoria = useMemo(() => categorias.map(categoriaToSelectOption), [categorias])
  // a divisão guarda só ícone e cor: na edição mostra a categoria equivalente
  const categoriaSalva =
    isEdit && divisao.icone ? categorias.find((c) => c.icone === divisao.icone && c.cor === divisao.cor)?.id : null
  const categoriaId = form.categoriaId ?? categoriaSalva ?? null

  // a API reparte os centavos nesta ordem: os outros primeiro, você por último
  const pessoas = [...form.outros, EU]
  const iguais = splitEqual(form.valorTotal, pessoas.length)
  const partes = Object.fromEntries(
    pessoas.map((p, i) => [p, form.tipo === 'IGUAL' ? (iguais[i] ?? 0) : Number(form.valores[p] ?? 0)])
  )
  const somado = pessoas.reduce((s, p) => s + partes[p], 0)
  const sobra = Math.round((form.valorTotal - somado) * 100) / 100
  const chamar = (p) => (p === EU ? 'Você' : p)

  const adicionar = (nomeCru) => {
    const nome = nomeCru.trim().replace(/\s+/g, ' ')
    if (!nome) return
    if (mesmoNome(nome, 'você') || form.outros.some((o) => mesmoNome(o, nome))) {
      setError(`${nome} já tá na conta.`)
      return
    }
    setError('')
    setNovo('')
    mudar({ outros: [...form.outros, nome] })
  }

  const tirar = (nome) =>
    mudar({
      outros: form.outros.filter((o) => o !== nome),
      ...(form.pagador === nome ? { pagador: EU } : {}),
    })

  const handleSubmit = async (event) => {
    event.preventDefault()
    // nome digitado e não adicionado entra na conta, em vez de sumir
    if (novo.trim()) {
      adicionar(novo)
      return
    }
    const falta = !(form.valorTotal > 0)
      ? 'Diz quanto deu a conta.'
      : !form.titulo.trim()
        ? 'Conta o que foi.'
        : !form.outros.length
          ? 'Põe pelo menos uma pessoa além de você.'
          : form.tipo === 'PERSONALIZADA' && !validarSomaPersonalizada(form.valorTotal, Object.values(partes))
            ? 'Os valores de cada um precisam somar o total.'
            : null
    setError(falta ?? '')
    if (falta) return

    const categoria = categorias.find((c) => c.id === categoriaId)
    const personalizada = form.tipo === 'PERSONALIZADA'
    const completo = {
      titulo: form.titulo.trim(),
      valorTotal: form.valorTotal,
      tipo: form.tipo,
      data: toDateOnly(form.data),
      icone: categoria?.icone ?? null,
      cor: categoria?.cor ?? null,
      participantes: form.outros.map((nome) => ({ nome, ...(personalizada ? { valor: partes[nome] } : {}) })),
      pagoPor: form.pagador === EU ? 'VOCE' : form.pagador,
      ...(personalizada ? { valorOrganizador: partes[EU] } : {}),
    }
    // sem categoria escolhida a edição mantém o ícone, e só reenvia as pessoas se algo mudou (PULSO-TASK-194)
    if (isEdit && !categoria) {
      delete completo.icone
      delete completo.cor
    }
    try {
      await onSubmit?.(isEdit ? montarPayloadEdicaoDivisao(divisao, completo) : completo)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar a divisão.')
    }
  }

  const sugestoes = conhecidos.filter((c) => !form.outros.some((o) => mesmoNome(o, c))).slice(0, 8)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: isEdit ? 'Editar divisão' : 'Rachar a conta',
        texto: 'Diz quanto deu e quem tava junto.',
        cor: 'roxo',
        desenho: <Acerto />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {isEdit ? 'Salvar alterações' : 'Rachar'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <div className="recibo recibo--previa" aria-live="polite">
            <p className="recibo__total">
              {form.titulo.trim() || 'Sua conta'}
              <strong>{formatCurrency(form.valorTotal)}</strong>
              {form.tipo === 'IGUAL' && form.outros.length && form.valorTotal > 0
                ? `Uns ${formatCurrency(partes[EU])} pra cada`
                : `${chamar(form.pagador)} pagou`}
            </p>
            <ul>
              {[EU, ...form.outros].map((p) => (
                <li key={p}>
                  <Avatar name={chamar(p)} size="sm" fallback="color" />
                  <span>
                    {chamar(p)}
                    {p === form.pagador ? <small>Pagou a conta</small> : null}
                  </span>
                  <strong>{formatCurrency(partes[p])}</strong>
                </li>
              ))}
            </ul>
          </div>

          <div className="com-previa__campos">
            <InputMoney
              label="Quanto deu"
              size="large"
              value={form.valorTotal}
              onChange={(valorTotal) => mudar({ valorTotal })}
            />
            <InputText
              label="O que foi"
              value={form.titulo}
              onChange={(e) => mudar({ titulo: e.target.value })}
              placeholder="Rodízio de sexta"
            />
            <Pergunta titulo="Quem tava junto?">
              {form.outros.length ? (
                <ul className="racha-gente">
                  {form.outros.map((nome) => (
                    <li key={nome}>
                      <Avatar name={nome} size="sm" fallback="color" />
                      {nome}
                      <button type="button" aria-label={`Tirar ${nome}`} onClick={() => tirar(nome)}>
                        <X size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="lista-marcar__nova">
                <InputText
                  aria-label="Nome de quem tava junto"
                  value={novo}
                  onChange={(e) => setNovo(e.target.value)}
                  placeholder="Escreve o nome"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      adicionar(novo)
                    }
                  }}
                />
                <Button type="button" variant="secondary" leftIcon={<Plus size={18} />} onClick={() => adicionar(novo)}>
                  Pôr
                </Button>
              </div>
              {sugestoes.length ? (
                <div className="ds-chips" role="group" aria-label="Quem já dividiu com você">
                  {sugestoes.map((nome) => (
                    <button key={nome} type="button" className="ds-chip" onClick={() => adicionar(nome)}>
                      {nome}
                    </button>
                  ))}
                </div>
              ) : null}
            </Pergunta>
            <Pergunta
              titulo="Quem pagou?"
              dica={form.outros.length ? null : 'Se foi outra pessoa, põe ela na conta primeiro.'}
            >
              <Chips
                aria-label="Quem pagou"
                value={form.pagador}
                onChange={(pagador) => mudar({ pagador })}
                options={[EU, ...form.outros].map((p) => ({ value: p, label: chamar(p) }))}
              />
            </Pergunta>
            <Pergunta titulo="Como divide?">
              <SegmentedControl
                aria-label="Como divide"
                value={form.tipo}
                onChange={(tipo) =>
                  mudar({ tipo, ...(tipo === 'PERSONALIZADA' && form.tipo === 'IGUAL' ? { valores: partes } : {}) })
                }
                options={[
                  { value: 'IGUAL', label: 'Igual pra todos' },
                  { value: 'PERSONALIZADA', label: 'Cada um com um valor' },
                ]}
              />
              {form.tipo === 'PERSONALIZADA' ? (
                <>
                  <div className="racha-valores">
                    {[EU, ...form.outros].map((p) => (
                      <InputMoney
                        key={p}
                        label={chamar(p)}
                        value={partes[p]}
                        onChange={(valor) => mudar({ valores: { ...form.valores, [p]: valor } })}
                      />
                    ))}
                  </div>
                  <p className={sobra ? 'racha-sobra racha-sobra--falta' : 'racha-sobra'} aria-live="polite">
                    {sobra > 0
                      ? `Falta distribuir ${formatCurrency(sobra)}`
                      : sobra < 0
                        ? `Passou ${formatCurrency(-sobra)} do total`
                        : 'Bateu certinho com o total'}
                  </p>
                </>
              ) : null}
            </Pergunta>
            <div className="janela__dupla">
              <DatePicker label="Quando" value={form.data} onChange={(data) => mudar({ data })} maxDate={new Date()} />
              <Select
                label="Categoria"
                value={categoriaId}
                onChange={(id) => mudar({ categoriaId: id })}
                options={opcoesDeCategoria}
                placeholder="Se quiser"
              />
            </div>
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
