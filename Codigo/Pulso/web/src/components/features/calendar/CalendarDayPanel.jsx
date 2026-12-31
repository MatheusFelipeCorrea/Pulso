import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeftRight, Banknote, Plus } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'
import { LinhaDeLembrete } from './lembretes.jsx'

const VALOR = {
  RECEITA: (v) => `+ ${v}`,
  DESPESA: (v) => `− ${v}`,
  TRANSFERENCIA: (v) => v,
}

export function CalendarDayPanel({
  selectedDate,
  detalhe,
  loading,
  onEditReminder,
  onDeleteReminder,
  onMarkPaid,
  onCreateReminder,
}) {
  if (!selectedDate) return null
  const transacoes = detalhe?.transacoes ?? []
  const lembretes = detalhe?.lembretes ?? []
  const recebimentos = detalhe?.recebimentosFixos ?? []

  return (
    <aside className="ds-card quadro cal-painel" aria-label="Dia escolhido" aria-busy={loading || undefined}>
      <header className="cal-painel__topo">
        <b aria-hidden="true">{format(selectedDate, 'd')}</b>
        <h2>
          <span className="sr-only">{format(selectedDate, 'd')}, </span>
          {format(selectedDate, 'EEEE', { locale: ptBR })}
          <small>{format(selectedDate, "MMMM 'de' yyyy", { locale: ptBR })}</small>
        </h2>
        {onCreateReminder && lembretes.length ? (
          <IconButton
            variant="secondary"
            ariaLabel="Novo lembrete neste dia"
            icon={<Plus size={20} />}
            onClick={onCreateReminder}
          />
        ) : null}
      </header>

      {loading ? (
        [1, 2, 3].map((i) => <Skeleton key={i} height={52} />)
      ) : (
        <>
          <section>
            <h3>Lembretes</h3>
            {lembretes.length ? (
              <ul>
                {lembretes.map((item) => (
                  <LinhaDeLembrete
                    key={item.id}
                    item={item}
                    noDia
                    onEdit={onEditReminder}
                    onDelete={onDeleteReminder}
                    onMarkPaid={onMarkPaid}
                  />
                ))}
              </ul>
            ) : (
              <>
                <p className="cal-painel__nada">Nenhum lembrete neste dia.</p>
                {onCreateReminder ? (
                  <Button variant="secondary" size="sm" leftIcon={<Plus size={17} />} onClick={onCreateReminder}>
                    Adicionar lembrete
                  </Button>
                ) : null}
              </>
            )}
          </section>

          {recebimentos.length ? (
            <section>
              <h3>Deve entrar</h3>
              <ul>
                {recebimentos.map((item) => (
                  <Linha
                    key={item.tipo}
                    as="li"
                    icone={
                      <Tile cor="azul">
                        <Banknote size={18} />
                      </Tile>
                    }
                    nome={item.label}
                    valor={`+ ${formatCurrency(item.valor)}`}
                    tom="entrou"
                  />
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h3>Transações</h3>
            {transacoes.length ? (
              <ul>
                {transacoes.map((tx) => (
                  <Linha
                    key={tx.id}
                    as="li"
                    icone={
                      <Tile cor={tx.categoria?.cor ?? (tx.tipo === 'TRANSFERENCIA' ? 'azul' : 'roxo')}>
                        {tx.tipo === 'TRANSFERENCIA' ? (
                          <ArrowLeftRight size={18} />
                        ) : (
                          resolveBadgeIcon(tx.categoria?.icone ?? 'Tag', { size: 18 })
                        )}
                      </Tile>
                    }
                    nome={tx.descricao || tx.categoria?.nome || 'Transferência'}
                    apoio={tx.recurso ? getResourceConfig(tx.recurso).label : null}
                    valor={(VALOR[tx.tipo] ?? VALOR.DESPESA)(formatCurrency(tx.valor))}
                    tom={tx.tipo === 'RECEITA' ? 'entrou' : undefined}
                  />
                ))}
              </ul>
            ) : (
              <p className="cal-painel__nada">Nenhuma transação neste dia.</p>
            )}
          </section>

          <dl className="cal-painel__contas">
            <div>
              <dt>Entrou</dt>
              <dd>{formatCurrency(detalhe?.totais?.receitas ?? 0)}</dd>
            </div>
            <div>
              <dt>Saiu</dt>
              <dd>{formatCurrency(detalhe?.totais?.despesas ?? 0)}</dd>
            </div>
            <div>
              <dt>Resultado</dt>
              <dd>{formatCurrency(detalhe?.totais?.saldo ?? 0)}</dd>
            </div>
          </dl>
        </>
      )}
    </aside>
  )
}
