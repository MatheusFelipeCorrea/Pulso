import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { calcSaldoDivida } from '@/utils/debtBalanceUtils.js'
import { formatPersonName } from '@/utils/personName.js'

const JANELA = 45

/** Dívidas abertas com prazo nos próximos dias, com a posição de 0 a 100. Atrasada fica no começo. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function prazosPelaFrente(dividas = [], hoje = new Date()) {
  return dividas
    .filter((d) => d.prazoDevolucao && !d.quitada)
    .map((d) => ({ divida: d, dias: differenceInCalendarDays(parseISO(d.prazoDevolucao), hoje) }))
    .filter(({ dias }) => dias <= JANELA)
    .sort((a, b) => a.dias - b.dias)
    .slice(0, 6)
    .reduce((lista, p) => {
      // do mesmo lado, prazos colados se afastam para os valores não se atropelarem
      const anterior = lista.findLast((x) => x.divida.direcao === p.divida.direcao)
      const ideal = (Math.max(0, p.dias) / JANELA) * 100
      return [...lista, { ...p, posicao: Math.min(100, anterior ? Math.max(ideal, anterior.posicao + 17) : ideal) }]
    }, [])
}

export function DebtResumo({ resumo, abertas = [], loading }) {
  const devem = Number(resumo?.meDevem?.total ?? 0)
  const devo = Number(resumo?.euDevo?.total ?? 0)
  // API antiga sem `saldoLiquido`: calcula pelos totais (PULSO-TASK-212)
  const saldo = Number(resumo?.saldoLiquido ?? (devem - devo).toFixed(2))
  const prazos = prazosPelaFrente(abertas)
  const total = devem + devo

  return (
    <section className="heroi dividas-resumo" aria-label="Resumo das dívidas" aria-busy={loading || undefined}>
      <div>
        {resumo ? (
          <>
            <div className="dividas-resumo__lados">
              <p>
                Te devem
                <strong>{formatCurrency(devem)}</strong>
              </p>
              <p>
                Você deve
                <strong>{formatCurrency(devo)}</strong>
              </p>
            </div>
            {total > 0 ? (
              <div className="dividas-resumo__barra" aria-hidden="true">
                {devem > 0 ? <i style={{ flexGrow: devem }} /> : null}
                {devo > 0 ? <i data-devo style={{ flexGrow: devo }} /> : null}
              </div>
            ) : null}
            <p className="heroi__apoio">
              {saldo > 0
                ? `Acertando tudo, entram ${formatCurrency(saldo)} pra você`
                : saldo < 0
                  ? `Acertando tudo, saem ${formatCurrency(-saldo)} do seu bolso`
                  : total > 0
                    ? 'Acertando tudo, fica zero a zero'
                    : 'Ninguém deve nada pra ninguém'}
            </p>
          </>
        ) : (
          <Skeleton height={110} />
        )}
      </div>
      {prazos.length ? (
        <div className="prazos">
          <h2>Os prazos pela frente</h2>
          <ol>
            {prazos.map(({ divida, dias, posicao }) => {
              const recebe = divida.direcao === 'ME_DEVEM'
              const nome = formatPersonName(divida.nomePessoa)
              return (
                <li key={divida.id} data-lado={recebe ? 'recebe' : 'paga'} style={{ '--x': `${posicao}%` }}>
                  <Avatar name={nome} size="sm" fallback="color" />
                  <span>
                    <b>{formatCurrency(calcSaldoDivida(divida).valorRestante)}</b>
                    <span className="prazos__texto">
                      {recebe ? `${nome} te paga` : `Você paga ${nome}`}
                      {', '}
                      {dias < 0 ? 'atrasado' : format(parseISO(divida.prazoDevolucao), 'd MMM', { locale: ptBR })}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
          <p aria-hidden="true">
            <span>hoje</span>
            <span>em cima você recebe, embaixo você paga</span>
            <span>{format(addDays(new Date(), JANELA), 'd MMM', { locale: ptBR })}</span>
          </p>
        </div>
      ) : null}
    </section>
  )
}
