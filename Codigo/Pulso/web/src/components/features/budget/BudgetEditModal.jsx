import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPercent } from '@/utils/formatPercent.js'
import { X } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { categoriaToSelectOption } from '@/utils/filterOptions.js'
import { cn } from '@/design-system/utils/cn.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { EscolherIcone } from '@/components/tela/Escolhas.jsx'
import { Colunas } from '@/components/illustrations/desenhos/Colunas.jsx'

const roundMoney = (valor) => Math.round(Number(valor) * 100) / 100

const limiteBase = (item) => Math.max(0, roundMoney(Number(item.limiteValor || 0) - Number(item.valorRollover || 0)))

const limiteTotal = (item) => roundMoney(Number(item.limiteValor || 0) + Number(item.valorRollover || 0))

const limiteNovo = (categoria) => ({
  categoriaId: categoria.id,
  categoriaNome: categoria.nome,
  categoriaIcone: categoria.icone,
  categoriaCor: categoria.cor,
  limiteValor: 0,
  rolloverAtivo: false,
  valorRollover: 0,
})

// lista fixa: um `[]` novo a cada desenho recarregaria os limites sem parar
const NENHUMA = []

export function BudgetEditModal({
  open,
  onClose,
  mesReferencia,
  categoriasComLimite = NENHUMA,
  categoriasSemOrcamento = NENHUMA,
  rendaMensal = 0,
  preselectCategoriaId = null,
  onSalvar,
  submitting = false,
}) {
  const [limites, setLimites] = useState([])
  const listaRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const atuais = categoriasComLimite.map((item) => ({
      categoriaId: item.categoriaId,
      categoriaNome: item.categoriaNome,
      categoriaIcone: item.categoriaIcone,
      categoriaCor: item.categoriaCor,
      // BUG-20 (PULSO-TASK-203): o limite salvo já inclui a sobra herdada; o campo edita só a base.
      // limiteValor: item.limiteValor,
      limiteValor: limiteBase(item),
      rolloverAtivo: item.rolloverAtivo ?? false,
      valorRollover: item.valorRollover ?? 0,
    }))
    const nova = categoriasSemOrcamento.find((c) => c.id === preselectCategoriaId)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- copia os limites do mês ao abrir
    setLimites(nova ? [...atuais, limiteNovo(nova)] : atuais)
  }, [open, categoriasComLimite, categoriasSemOrcamento, preselectCategoriaId])

  // abriu por uma categoria: vai direto no campo dela
  useEffect(() => {
    if (!open || !preselectCategoriaId) return
    const campo = listaRef.current?.querySelector(`[data-categoria="${preselectCategoriaId}"] input`)
    campo?.scrollIntoView?.({ block: 'center' })
    campo?.focus()
  }, [open, preselectCategoriaId, limites.length])

  const categoriasDisponiveis = useMemo(() => {
    const idsUsados = new Set(limites.map((item) => item.categoriaId))
    const removidas = categoriasComLimite
      .filter((item) => !idsUsados.has(item.categoriaId))
      .map((item) => ({
        id: item.categoriaId,
        nome: item.categoriaNome,
        icone: item.categoriaIcone,
        cor: item.categoriaCor,
      }))
    const map = new Map()
    ;[...categoriasSemOrcamento, ...removidas].forEach((item) => map.set(item.id, item))
    return [...map.values()].filter((item) => !idsUsados.has(item.id))
  }, [categoriasComLimite, categoriasSemOrcamento, limites])

  const categoriaOptions = categoriasDisponiveis.map(categoriaToSelectOption)

  // const orcamentoTotal = limites.reduce((sum, item) => sum + Number(item.limiteValor || 0), 0)
  const orcamentoTotal = limites.reduce((sum, item) => sum + limiteTotal(item), 0)
  const sobra = rendaMensal - orcamentoTotal
  const sobraPct = rendaMensal > 0 ? Math.round((sobra / rendaMensal) * 100) : 0
  const acimaDaRenda = rendaMensal > 0 && orcamentoTotal > rendaMensal
  const semRenda = !(Number(rendaMensal) > 0)

  const handleRemover = (categoriaId) => {
    setLimites((prev) => prev.filter((item) => item.categoriaId !== categoriaId))
  }

  const handleAtualizarValor = (categoriaId, valor) => {
    setLimites((prev) =>
      prev.map((item) => (item.categoriaId === categoriaId ? { ...item, limiteValor: valor } : item))
    )
  }

  const handleAtualizarRollover = (categoriaId, ativo) => {
    setLimites((prev) =>
      prev.map((item) => (item.categoriaId === categoriaId ? { ...item, rolloverAtivo: ativo } : item))
    )
  }

  const handleAdicionar = (id) => {
    const categoria = categoriasDisponiveis.find((item) => item.id === id)
    if (categoria) setLimites((prev) => [...prev, limiteNovo(categoria)])
  }

  const handleSalvar = async () => {
    // BUG-20 (PULSO-TASK-203): a página já exibe o toast de erro e relança; sem o catch a
    // rejeição ficava sem tratamento.
    try {
      await onSalvar?.({
        mesReferencia,
        limites: limites.map((item) => ({
          categoriaId: item.categoriaId,
          // limiteValor: Number(item.limiteValor),
          limiteValor: limiteTotal(item),
          rolloverAtivo: Boolean(item.rolloverAtivo),
        })),
      })
    } catch {
      // modal continua aberto para o usuário tentar de novo
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: 'Ajustar limites',
        texto: 'Quanto dá pra gastar em cada categoria por mês.',
        cor: 'roxo',
        desenho: <Colunas />,
      }}
    >
      <CorpoDaJanela
        rodape={
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSalvar} loading={submitting}>
              Salvar limites
            </Button>
          </>
        }
      >
        <div className={cn('orc-conta', acimaDaRenda && 'orc-conta--passou')}>
          <span>
            Seus limites somam
            <strong>{formatCurrency(orcamentoTotal)}</strong>
          </span>
          {/* PRD-09 (PULSO-TASK-205): sem renda configurada o modal dizia "Ótimo!". */}
          {semRenda ? (
            <p data-testid="budget-edit-modal-sem-renda">
              Conta sua renda em Configurações que eu comparo com os limites.
            </p>
          ) : acimaDaRenda ? (
            <p>
              Passa {formatCurrency(-sobra)} da sua renda de {formatCurrency(rendaMensal)}.
            </p>
          ) : (
            <p>
              Ótimo! Sobram {formatCurrency(sobra)} da sua renda de {formatCurrency(rendaMensal)},{' '}
              {formatPercent(sobraPct)}.
            </p>
          )}
        </div>
        <p className="ds-dica">Eu te aviso quando uma categoria chegar em 80%.</p>

        {limites.length === 0 ? (
          <p className="vazio-curto">Nenhum limite ainda. Escolhe uma categoria embaixo.</p>
        ) : null}
        <ul className="orc-limites" ref={listaRef}>
          {limites.map((item) => (
            <li key={item.categoriaId} data-categoria={item.categoriaId}>
              <Tile cor={item.categoriaCor}>{resolveBadgeIcon(item.categoriaIcone ?? 'Tag', { size: 18 })}</Tile>
              <span className="orc-limites__nome">
                <b>{item.categoriaNome}</b>
                {item.valorRollover > 0 ? (
                  <small data-testid={`budget-rollover-hint-${item.categoriaId}`}>
                    + {formatCurrency(item.valorRollover)} do mês passado, dá {formatCurrency(limiteTotal(item))}
                  </small>
                ) : null}
              </span>
              <InputMoney
                aria-label={`Limite de ${item.categoriaNome}`}
                value={item.limiteValor}
                onChange={(value) => handleAtualizarValor(item.categoriaId, value)}
              />
              <IconButton
                variant="ghost"
                ariaLabel={`Remover ${item.categoriaNome}`}
                icon={<X size={18} />}
                onClick={() => handleRemover(item.categoriaId)}
              />
              <Toggle
                size="compact"
                label="O que sobrar passa pro mês que vem"
                aria-label={`Acumular sobra de ${item.categoriaNome} no próximo mês`}
                checked={item.rolloverAtivo}
                onChange={(value) => handleAtualizarRollover(item.categoriaId, value)}
              />
            </li>
          ))}
        </ul>

        {categoriaOptions.length ? (
          <Pergunta titulo="Pôr limite em mais uma">
            <EscolherIcone rotulo="Pôr limite em" opcoes={categoriaOptions} onChange={handleAdicionar} />
          </Pergunta>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
