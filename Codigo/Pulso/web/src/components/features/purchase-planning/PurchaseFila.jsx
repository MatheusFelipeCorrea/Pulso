import { addMonths, format, isSameMonth, startOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { desenhoDoItem } from './fila.js'

/** Os próximos 12 meses com o desejo que cabe em cada um. */
export function PurchaseFila({ resumo, fila = [], loading }) {
  const sobra = Number(resumo?.sobraMensal ?? 0)
  const meses = Array.from({ length: 12 }, (_, i) => startOfMonth(addMonths(new Date(), i)))
  const depois = fila.filter((f) => f.mes && f.daqui > 11)
  const nomes = new Intl.ListFormat('pt-BR').format(depois.map((f) => f.item.nome))
  return (
    <section className="heroi fila" aria-label="Fila de compras" aria-busy={loading || undefined}>
      <div>
        <p className="heroi__rotulo">Costuma sobrar por mês</p>
        {resumo ? <p className="heroi__valor">{formatCurrency(sobra)}</p> : <Skeleton width={220} height={56} />}
        <p className="heroi__apoio">
          {resumo?.totalItens === 1 ? '1 desejo soma' : `${resumo?.totalItens ?? 0} desejos somam`}{' '}
          {formatCurrency(Number(resumo?.totalValor ?? 0))}
        </p>
        {resumo && Number(resumo.rendaMensal) > 0 && resumo.totalImpactoRenda > 0 ? (
          <p className="fila__impacto">
            Se parcelar tudo, vão <b>{formatPercent(resumo.totalImpactoRenda)}</b> da sua renda todo mês.
          </p>
        ) : null}
      </div>
      {sobra > 0 ? (
        <div>
          <ol className="fila__meses">
            {meses.map((mes) => {
              const daqui = fila.filter((f) => f.mes && isSameMonth(f.mes, mes))
              return (
                <li key={mes.toISOString()} data-tem={daqui.length > 0 || undefined}>
                  {format(mes, 'MMM', { locale: ptBR })}
                  {daqui.slice(0, 2).map(({ item }) => (
                    <span key={item.id}>
                      <Cena id={desenhoDoItem(item)} />
                      <span className="sr-only">{item.nome}</span>
                    </span>
                  ))}
                  {daqui.length > 2 ? <small>mais {daqui.length - 2}</small> : null}
                </li>
              )
            })}
          </ol>
          {depois.length ? <p className="fila__depois">Fica pra depois: {nomes}.</p> : null}
        </div>
      ) : resumo ? (
        <p className="fila__sem">
          Nos últimos meses não sobrou dinheiro, então não dá pra dizer quando cada desejo cabe. Corta um gasto ou usa
          uma meta pra juntar aos poucos.
        </p>
      ) : null}
    </section>
  )
}
