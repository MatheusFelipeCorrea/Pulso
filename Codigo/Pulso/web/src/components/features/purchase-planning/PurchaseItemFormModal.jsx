import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputNumber } from '@/design-system/components/inputs/InputNumber/InputNumber.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import {
  faltaNoVinculo,
  semVinculo,
  useMetasAtivas,
  VincularMeta,
  vinculoParaApi,
} from '@/components/features/goals/VincularMeta.jsx'
import { Sacola } from '@/components/illustrations/desenhos/Sacola.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { EscolherFoto } from '@/components/tela/EscolherFoto.jsx'
import { EscolherIcone } from '@/components/tela/Escolhas.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { useFotoPrevia } from '@/hooks/useFotoPrevia.js'
import * as purchasePlanningService from '@/services/purchasePlanningService.js'
import {
  calcComprometimentoParcela,
  capitalizeNomeItem,
  CATEGORIA_OPTIONS,
  COMPROMETIMENTO_NIVEL,
  formatComprometimentoPercentual,
  getCategoryIconConfig,
  PRIORIDADE_OPTIONS,
} from '@/utils/purchasePlanningUtils.js'
import { desenhoDoItem } from './fila.js'

const vazio = () => ({
  nome: '',
  valorEstimado: 0,
  prioridade: 'MEDIA',
  // nula: a API escolhe pelo nome (PULSO-TASK-208)
  categoria: null,
  observacoes: '',
  linkProduto: '',
  imagemUrl: '',
  simularParcelas: true,
  parcelas: 10,
  vincular: false,
  vinculo: semVinculo(),
})

const CONSELHO = {
  [COMPROMETIMENTO_NIVEL.SAUDAVEL]: 'Cabe tranquilo.',
  [COMPROMETIMENTO_NIVEL.ATENCAO]: 'Cabe apertado, pensa bem.',
  [COMPROMETIMENTO_NIVEL.ARRISCADO]: 'É pesado pra sua renda.',
}

const FONTES = {
  link_produto: 'Achei no link da loja.',
  pagina_imagem: 'Achei na página do link.',
  busca_internet: 'Achei na internet pelo nome.',
}

export function PurchaseItemFormModal({ open, onClose, onSubmit, item = null, submitting = false, rendaMensal = 0 }) {
  const [form, setForm] = useState(vazio)
  const [arquivo, setArquivo] = useState(null)
  const [fonte, setFonte] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const [semFoto, setSemFoto] = useState(null)
  const [error, setError] = useState('')
  const metas = useMetasAtivas(open && !item)
  const previa = useFotoPrevia(arquivo)
  const isEdit = Boolean(item)
  const mudar = (campos) => setForm((f) => ({ ...f, ...campos }))

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copia o item para o formulário ao abrir
    setError('')
    setArquivo(null)
    setFonte(null)
    setForm(
      item
        ? {
            ...vazio(),
            nome: item.nome ?? '',
            valorEstimado: Number(item.valorEstimado) || 0,
            prioridade: item.prioridade ?? 'MEDIA',
            categoria: item.categoria ?? 'OUTROS',
            observacoes: item.observacoes ?? '',
            linkProduto: item.linkProduto ?? '',
            imagemUrl: item.imagemUrl ?? '',
            simularParcelas: item.simularParcelas ?? true,
            parcelas: item.parcelas ?? 12,
          }
        : vazio()
    )
  }, [open, item])

  const nome = form.nome.trim()
  const link = form.linkProduto.trim()
  const imagem = form.imagemUrl.trim()
  const foto = previa || (imagem && semFoto !== imagem ? imagem : null)
  const parcela = calcComprometimentoParcela(form.valorEstimado, form.parcelas, rendaMensal)

  const buscarImagem = async () => {
    if (!nome && !link && !imagem) {
      setError('Diz o nome ou cola o link que eu procuro a foto.')
      return
    }
    setBuscando(true)
    setError('')
    try {
      const achada = await purchasePlanningService.resolverImagem({
        nome: nome || undefined,
        imagemUrl: imagem || null,
        linkProduto: link || null,
        buscarNaInternet: true,
      })
      if (achada?.imagemUrl) {
        setArquivo(null)
        mudar({ imagemUrl: achada.imagemUrl })
        setFonte(achada.fonte)
      } else {
        setError('Não achei nenhuma foto. Tenta outro link ou escolhe uma sua.')
      }
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui procurar a foto.')
    } finally {
      setBuscando(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const falta = !nome
      ? 'Diz o que você quer comprar.'
      : !(form.valorEstimado > 0)
        ? 'Diz mais ou menos quanto custa.'
        : form.vincular && !isEdit
          ? faltaNoVinculo(form.vinculo)
          : null
    setError(falta ?? '')
    if (falta) return

    const payload = {
      nome: capitalizeNomeItem(nome),
      valorEstimado: form.valorEstimado,
      prioridade: form.prioridade,
      ...(form.categoria ? { categoria: form.categoria } : {}),
      observacoes: form.observacoes.trim() || null,
      linkProduto: link || null,
      imagemUrl: arquivo ? null : imagem || null,
      buscarImagemAuto: !imagem && !arquivo,
      simularParcelas: form.simularParcelas,
      parcelas: form.parcelas,
      ...(form.vincular && !isEdit ? { vincularMeta: true, ...vinculoParaApi(form.vinculo, `Comprar: ${nome}`) } : {}),
    }
    try {
      await onSubmit?.(payload, arquivo)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: isEdit ? 'Editar desejo' : 'O que você quer comprar?',
        texto: 'Anota o desejo e vê se cabe no mês.',
        cor: 'laranja',
        desenho: <Sacola />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {isEdit ? 'Salvar alterações' : 'Pôr na lista'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <div className="com-previa__lado">
            <Cartaz
              as="div"
              claro
              cena={desenhoDoItem(form)}
              foto={foto}
              onFotoErro={() => setSemFoto(imagem)}
              nome={capitalizeNomeItem(nome) || 'Seu desejo'}
            >
              <div>
                <strong className="cartaz__valor">{formatCurrency(form.valorEstimado)}</strong>
                {form.simularParcelas && form.valorEstimado > 0
                  ? `ou ${form.parcelas}x de ${formatCurrency(parcela.parcela)}`
                  : null}
              </div>
            </Cartaz>
            <EscolherFoto
              dica={FONTES[fonte] ?? 'Sem foto eu ponho um desenho.'}
              temFoto={Boolean(arquivo || imagem)}
              disabled={buscando}
              onEscolher={(file) => {
                setArquivo(file)
                mudar({ imagemUrl: '' })
              }}
              onTirar={() => {
                setArquivo(null)
                setFonte(null)
                mudar({ imagemUrl: '' })
              }}
            >
              <Button
                type="button"
                variant="secondary"
                leftIcon={<Search size={18} />}
                loading={buscando}
                onClick={buscarImagem}
              >
                Procurar
              </Button>
            </EscolherFoto>
          </div>
          <div className="com-previa__campos">
            <InputText
              label="O que é"
              value={form.nome}
              onChange={(e) => mudar({ nome: e.target.value })}
              placeholder="Notebook pra faculdade"
            />
            <InputMoney
              label="Quanto custa"
              size="large"
              value={form.valorEstimado}
              onChange={(valorEstimado) => mudar({ valorEstimado })}
            />
            <Pergunta titulo="Quanto você quer isso?">
              <Chips
                aria-label="Prioridade"
                value={form.prioridade}
                onChange={(prioridade) => mudar({ prioridade })}
                options={PRIORIDADE_OPTIONS.map((p) => ({
                  ...p,
                  label: { ALTA: 'Muito', MEDIA: 'Quero', BAIXA: 'Pode esperar' }[p.value],
                }))}
              />
            </Pergunta>
            <Pergunta titulo="Tipo" dica="Se não escolher, eu descubro pelo nome.">
              <EscolherIcone
                rotulo="Tipo"
                valor={form.categoria}
                onChange={(categoria) =>
                  mudar({ categoria: categoria === form.categoria && !isEdit ? null : categoria })
                }
                opcoes={CATEGORIA_OPTIONS.map((c) => {
                  const { icon, color } = getCategoryIconConfig(c.value)
                  return { ...c, label: c.value === 'CASA_ELETRODOMESTICOS' ? 'Casa' : c.label, icon: resolveBadgeIcon(icon, { size: 20 }), cor: color }
                })}
              />
            </Pergunta>
            <div className="desejo-parcelas">
              <Toggle
                checked={form.simularParcelas}
                onChange={(simularParcelas) => mudar({ simularParcelas })}
                label="Ver parcelado"
                description="Comparo a parcela com a sua renda."
              />
              {form.simularParcelas ? (
                <>
                  <InputNumber
                    label="Em quantas vezes"
                    value={form.parcelas}
                    onChange={(parcelas) => mudar({ parcelas })}
                    min={1}
                    max={48}
                  />
                  {form.valorEstimado > 0 ? (
                    <p className="ds-dica" aria-live="polite">
                      {rendaMensal > 0
                        ? `${formatCurrency(parcela.parcela)} por mês, ${formatComprometimentoPercentual(parcela.percentual)} da sua renda. ${CONSELHO[parcela.nivel]}`
                        : `${formatCurrency(parcela.parcela)} por mês. Conta sua renda em Configurações pra eu dizer se cabe.`}
                    </p>
                  ) : null}
                </>
              ) : null}
            </div>
            {isEdit ? null : (
              <>
                <Toggle
                  checked={form.vincular}
                  onChange={(vincular) =>
                    mudar({ vincular, vinculo: semVinculo(nome ? `Comprar: ${nome}` : '', form.valorEstimado) })
                  }
                  label="Juntar numa meta"
                  description="Você guarda aos poucos e acompanha quanto falta."
                />
                {form.vincular ? (
                  <VincularMeta metas={metas} valor={form.vinculo} onChange={(vinculo) => mudar({ vinculo })} />
                ) : null}
              </>
            )}
            <InputText
              label="Link do produto"
              value={form.linkProduto}
              onChange={(e) => mudar({ linkProduto: e.target.value })}
              placeholder="https://"
              type="url"
            />
            <InputText
              label="Link da foto"
              value={form.imagemUrl}
              onChange={(e) => {
                setArquivo(null)
                setFonte(null)
                mudar({ imagemUrl: e.target.value })
              }}
              placeholder="https://"
              type="url"
            />
            <Textarea
              label="Anotação"
              value={form.observacoes}
              onChange={(e) => mudar({ observacoes: e.target.value })}
              placeholder="Cor, tamanho, loja preferida"
              maxLength={300}
              rows={2}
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
