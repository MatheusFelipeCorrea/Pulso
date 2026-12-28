import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeftRight, Check, CheckCircle2, ClipboardCheck, PartyPopper, Pencil } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { TransactionFormModal } from '@/components/features/transactions/TransactionFormModal.jsx'
import { DeleteTransactionModal } from '@/components/features/transactions/DeleteTransactionModal.jsx'
import { useTransactionFilterOptions } from '@/hooks/useTransactionFilterOptions.js'
import * as weeklyReviewService from '@/services/weeklyReviewService.js'
import * as transactionService from '@/services/transactionService.js'
import * as tagService from '@/services/tagService.js'

/** Só a data (YYYY-MM-DD), para o fuso não mudar o dia exibido. */
const dia = (iso, formato) => format(parseISO(String(iso).slice(0, 10)), formato, { locale: ptBR })

const mensagemErro = (err, padrao) => err?.response?.data?.message ?? padrao

function compararSemanas(atual, anterior) {
  if (!anterior) return 'Sem gastos na semana anterior para comparar'
  const variacao = Math.round(((atual - anterior) / anterior) * 100)
  if (variacao === 0) return 'Igual à semana anterior'
  return `${Math.abs(variacao)}% ${variacao > 0 ? 'a mais' : 'a menos'} que na semana anterior`
}

function Resumo({ revisao }) {
  const { resumo, total, confirmadas } = revisao
  const progresso = total ? Math.round((confirmadas / total) * 100) : 0

  return (
    <section className="weekly-review__summary" aria-label="Resumo da semana">
      <div className="weekly-review__stats">
        <div className="weekly-review__stat">
          <span>Entrou</span>
          <strong className="is-income">{formatCurrency(resumo.receitas)}</strong>
        </div>
        <div className="weekly-review__stat">
          <span>Saiu</span>
          <strong className="is-expense">{formatCurrency(resumo.despesas)}</strong>
          <small>{compararSemanas(resumo.despesas, resumo.despesasSemanaAnterior)}</small>
        </div>
        <div className="weekly-review__stat">
          <span>Saldo da semana</span>
          <strong>{formatCurrency(resumo.saldo)}</strong>
        </div>
      </div>

      {resumo.topCategorias.length ? (
        <ul className="weekly-review__top" aria-label="Onde mais pesou">
          {resumo.topCategorias.map((categoria) => (
            <li key={categoria.nome}>
              <i style={{ background: categoria.cor ?? 'var(--ds-color-primary)' }} aria-hidden />
              {categoria.nome}
              <strong>{formatCurrency(categoria.total)}</strong>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="weekly-review__progress">
        <div
          className="weekly-review__bar"
          role="progressbar"
          aria-label="Transações confirmadas"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={confirmadas}
        >
          <span style={{ width: `${progresso}%` }} />
        </div>
        <span>
          {confirmadas} de {total} confirmadas
        </span>
      </div>
    </section>
  )
}

function Linha({ transacao, ocupado, onConfirmar, onAjustar }) {
  const transferencia = transacao.tipo === 'TRANSFERENCIA'
  const titulo = transacao.descricao || transacao.categoria?.nome || 'Transferência'
  const cor = transferencia ? '#3B82F6' : (transacao.categoria?.cor ?? '#7C3AED')
  const sinal = transacao.tipo === 'RECEITA' ? '+' : transferencia ? '' : '−'

  return (
    <li className={`weekly-review__row${transacao.confirmada ? ' is-confirmed' : ''}`}>
      <span
        className="weekly-review__icon"
        style={{ color: cor, background: `color-mix(in srgb, ${cor} 16%, transparent)` }}
        aria-hidden
      >
        {transferencia ? <ArrowLeftRight size={18} /> : resolveBadgeIcon(transacao.categoria?.icone ?? 'Tag', { size: 18 })}
      </span>
      <div className="weekly-review__info">
        <p>{titulo}</p>
        <small>
          {dia(transacao.data, "EEEE, dd 'de' MMM")}
          {transacao.categoria?.nome ? ` · ${transacao.categoria.nome}` : ''}
        </small>
      </div>
      <strong className={transacao.tipo === 'RECEITA' ? 'is-income' : ''}>
        {sinal}
        {formatCurrency(Number(transacao.valor))}
      </strong>
      <div className="weekly-review__actions">
        <Button variant="ghost" size="sm" leftIcon={<Pencil size={14} />} onClick={() => onAjustar(transacao)}>
          Ajustar
        </Button>
        {transacao.confirmada ? (
          <span className="weekly-review__done">
            <CheckCircle2 size={16} aria-hidden /> Confirmada
          </span>
        ) : (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Check size={14} />}
            onClick={() => onConfirmar(transacao)}
            disabled={ocupado}
            aria-label={`Confirmar ${titulo}`}
          >
            Confirmar
          </Button>
        )}
      </div>
    </li>
  )
}

export default function WeeklyReviewPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const { data: opcoes, reload: recarregarOpcoes } = useTransactionFilterOptions()
  const [revisao, setRevisao] = useState(null)
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [emEdicao, setEmEdicao] = useState(null)
  const [emExclusao, setEmExclusao] = useState(null)

  const carregar = useCallback(async () => {
    try {
      setRevisao(await weeklyReviewService.obterRevisao())
      setErro(null)
    } catch (err) {
      setErro(mensagemErro(err, 'Tente novamente em instantes.'))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o estado só muda depois da resposta da API
    carregar()
  }, [carregar])

  const enviar = async (acao, sucesso) => {
    setOcupado(true)
    try {
      setRevisao(await acao())
      if (sucesso) toast.success(sucesso)
    } catch (err) {
      toast.error(mensagemErro(err, 'Não foi possível salvar a revisão.'))
      await carregar()
    } finally {
      setOcupado(false)
    }
  }

  const salvar = async (payload) => {
    setSalvando(true)
    try {
      const tags = [...(payload.tags ?? [])]
      for (const nome of payload.tagNames ?? []) tags.push((await tagService.criarTag(nome)).id)
      await transactionService.atualizarTransacao(emEdicao.id, {
        tipo: payload.tipo,
        categoriaId: payload.categoriaId,
        recurso: payload.recurso,
        recursoDestino: payload.recursoDestino,
        valor: payload.valor,
        descricao: payload.descricao,
        data: payload.data,
        tags: [...new Set(tags)],
        recorrente: payload.recorrente,
        regraRecorrencia: payload.regraRecorrencia,
      })
      toast.success('Transação ajustada!')
      setEmEdicao(null)
      await Promise.all([carregar(), recarregarOpcoes()])
    } catch (err) {
      toast.error(mensagemErro(err, 'Erro ao salvar transação'))
      throw err
    } finally {
      setSalvando(false)
    }
  }

  const excluir = async ({ excluirFuturas, dataCorte }) => {
    setSalvando(true)
    try {
      await transactionService.excluirTransacao(emExclusao.id, excluirFuturas, dataCorte)
      toast.success('Transação excluída.')
      setEmExclusao(null)
      setEmEdicao(null)
      await carregar()
    } catch (err) {
      toast.error(mensagemErro(err, 'Erro ao excluir transação'))
    } finally {
      setSalvando(false)
    }
  }

  const periodo = revisao
    ? `${dia(revisao.semana.inicio, "dd 'de' MMMM")} a ${dia(revisao.semana.fim, "dd 'de' MMMM")}`
    : 'Confira a semana que passou'
  const concluida = Boolean(revisao?.concluidaEm)
  const pendentes = revisao ? revisao.total - revisao.confirmadas : 0

  return (
    <div className="weekly-review">
      <header className="weekly-review__header">
        <span className="weekly-review__header-icon" aria-hidden>
          <ClipboardCheck size={24} />
        </span>
        <div>
          <h1>Revisão semanal</h1>
          <p>{periodo}</p>
        </div>
      </header>

      {!revisao && !erro ? (
        <div className="weekly-review__loading" aria-busy="true">
          <Skeleton variant="card" height={180} />
          <Skeleton variant="card" height={320} />
        </div>
      ) : null}

      {erro ? (
        <ErrorState variant="inline" title="Não foi possível carregar a revisão" message={erro} onRetry={carregar} />
      ) : null}

      {revisao && revisao.total === 0 ? (
        <EmptyState
          icon={<ClipboardCheck strokeWidth={1.5} />}
          title="Nada para revisar nesta semana"
          description="Não há lançamentos no período. Registre suas movimentações para revisar na próxima segunda."
          action={{ label: 'Ir para transações', onClick: () => navigate('/transactions') }}
        />
      ) : null}

      {revisao && revisao.total > 0 ? (
        <>
          {concluida ? (
            <div className="weekly-review__celebrate" role="status">
              <PartyPopper size={22} aria-hidden />
              <div>
                <strong>Revisão concluída!</strong>
                <p>Sua semana está conferida. A próxima fica pronta na segunda-feira.</p>
              </div>
            </div>
          ) : null}

          <Resumo revisao={revisao} />

          <section className="weekly-review__list" aria-labelledby="weekly-review-lista">
            <div className="weekly-review__list-header">
              <div>
                <h2 id="weekly-review-lista">Seus lançamentos</h2>
                <p>Confirme o que está certo e ajuste o que não estiver.</p>
              </div>
              {!concluida || pendentes > 0 ? (
                <Button
                  leftIcon={<CheckCircle2 size={16} />}
                  loading={ocupado}
                  onClick={() =>
                    enviar(() => weeklyReviewService.concluirRevisao(revisao.semana.inicio), 'Revisão concluída! 💜')
                  }
                >
                  {pendentes > 0 ? 'Confirmar tudo e concluir' : 'Concluir revisão'}
                </Button>
              ) : null}
            </div>
            <ul>
              {revisao.transacoes.map((transacao) => (
                <Linha
                  key={transacao.id}
                  transacao={transacao}
                  ocupado={ocupado}
                  onAjustar={setEmEdicao}
                  onConfirmar={(t) =>
                    enviar(() => weeklyReviewService.confirmarTransacoes(revisao.semana.inicio, [t.id]))
                  }
                />
              ))}
            </ul>
          </section>
        </>
      ) : null}

      <TransactionFormModal
        open={Boolean(emEdicao)}
        mode="edit"
        transacao={emEdicao}
        opcoes={opcoes}
        onClose={() => setEmEdicao(null)}
        onSubmit={salvar}
        onDelete={() => setEmExclusao(emEdicao)}
        submitting={salvando}
      />
      <DeleteTransactionModal
        open={Boolean(emExclusao)}
        transacao={emExclusao}
        onClose={() => setEmExclusao(null)}
        onConfirm={excluir}
        loading={salvando}
      />
    </div>
  )
}
