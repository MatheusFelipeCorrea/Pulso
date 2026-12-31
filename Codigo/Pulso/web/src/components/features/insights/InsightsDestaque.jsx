import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import {
  fraseDaRenda,
  leituraDoMes,
  percentualDaRenda,
  rendaDoPainel,
  textoPercentual,
  textoVariacao,
} from '@/utils/insightUtils.js'

/** Primeira leitura do mês: quanto da renda já foi e para onde. */
export function InsightsDestaque({ painel }) {
  const { resumo } = painel
  const renda = rendaDoPainel(painel)
  const gasto = renda.gastoSobreRenda ?? 0
  const maior = (painel.categorias ?? []).find((c) => c.atual > 0)
  const parteDoMaior = maior ? (maior.percentualDaRenda ?? percentualDaRenda(maior.atual, renda.valor)) : null
  const faltou = resumo.saldo < 0
  const numeros = [
    {
      nome: 'Entrou',
      valor: resumo.receitas,
      apoio: textoVariacao(resumo.variacaoReceitas),
      Icone: ArrowDownLeft,
      tom: 'entrou',
    },
    {
      nome: 'Saiu',
      valor: resumo.despesas,
      apoio: textoVariacao(resumo.variacaoDespesas),
      Icone: ArrowUpRight,
      tom: 'saiu',
    },
    { nome: faltou ? 'Faltou' : 'Sobrou', valor: Math.abs(resumo.saldo), Icone: Wallet },
  ]
  return (
    <section className="heroi" aria-labelledby="ins-renda">
      <div>
        <h2 id="ins-renda" className="ins-frase">
          {fraseDaRenda({ renda: renda.valor, despesas: resumo.despesas })}
        </h2>
        <p className="ins-leitura">{leituraDoMes(painel)}</p>
      </div>
      <div className="ins-medidor" role="img" aria-label={`${textoPercentual(gasto)} da renda já foi gasto`}>
        <span data-passou={gasto > 100 || undefined} style={{ width: `${Math.min(100, Math.max(0, gasto))}%` }} />
      </div>
      <p className="ins-medidor__fala">
        <b>{textoPercentual(gasto)}</b> da renda já foi.
        {maior && parteDoMaior != null
          ? ` O maior destino foi ${maior.nome}, com ${formatCurrency(maior.atual)}, ${textoPercentual(parteDoMaior)} dela.`
          : ''}
        {renda.fonte === 'planejada' ? ' Ainda não entrou nada nesse mês, então comparei com a renda planejada.' : ''}
      </p>
      <div className="heroi__numeros">
        {numeros.map(({ nome, valor, apoio, Icone, tom }) => (
          <div key={nome} className="numero">
            <span className={`numero__icone${tom ? ` numero__icone--${tom}` : ''}`} aria-hidden="true">
              <Icone size={19} />
            </span>
            <span>
              <small>{nome}</small>
              <strong>{formatCurrency(valor)}</strong>
              {apoio ? <small>{apoio}</small> : null}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
