import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Fluxo } from '@/components/tela/Fluxo.jsx'
import { quemDevePraQuem } from '@/utils/expenseSplitUtils.js'

export function ExpenseSplitResumo({ resumo, ativas = [], loading, onRetry }) {
  const falhou = !resumo && !loading
  const saldo = Number(resumo?.saldo ?? 0)
  return (
    <section className="heroi racha-resumo" aria-label="No fim das contas" aria-busy={loading || undefined}>
      <div>
        <p className="heroi__rotulo">
          {saldo < 0 ? 'No fim das contas, você deve' : saldo > 0 ? 'No fim das contas, te devem' : 'No fim das contas'}
        </p>
        {resumo ? (
          <p className="heroi__valor">{saldo ? formatCurrency(Math.abs(saldo)) : 'Tá tudo certo'}</p>
        ) : falhou ? (
          <>
            <p>Não consegui somar agora.</p>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Tentar de novo
            </Button>
          </>
        ) : (
          <Skeleton width={220} height={56} />
        )}
        {resumo ? (
          <p className="heroi__apoio">
            Te devem {formatCurrency(Number(resumo.meDevem ?? 0))} e você deve{' '}
            {formatCurrency(Number(resumo.euDevo ?? 0))}
          </p>
        ) : null}
      </div>
      <Fluxo {...quemDevePraQuem(ativas)} />
    </section>
  )
}
