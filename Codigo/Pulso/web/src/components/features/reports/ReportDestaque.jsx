import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Colunas } from '@/components/tela/Graficos.jsx'
import { formatMesEixo, serieAtravessaAnos } from '@/utils/reportUtils.js'
import { falarVariacao } from './falas.js'

/** Resultado do período, o que entrou e saiu, e os meses lado a lado. */
export function ReportDestaque({ data, loading }) {
  if (!data) return <Skeleton variant="card" height={400} />
  const { comparativo, periodo, serieMensal = [] } = data
  const anterior = periodo?.anterior?.rotulo ?? 'período anterior'
  const comAno = serieAtravessaAnos(serieMensal)
  const escolhidos = new Set(periodo?.meses)
  const saldo = Number(comparativo.saldo.atual)

  const itens = serieMensal.map((m) => ({
    id: m.mes,
    nome: formatMesEixo(m.mes, comAno).toLowerCase(),
    fala: `${formatMesEixo(m.mes, true)}: entrou ${formatCurrency(Number(m.receitas))}, saiu ${formatCurrency(Number(m.despesas))}`,
    fraca: escolhidos.size > 0 && !escolhidos.has(m.mes),
    barras: [
      { valor: Number(m.receitas), cor: 'var(--ds-entrou)' },
      { valor: Number(m.despesas), cor: 'var(--ds-saiu)' },
    ],
  }))

  const partes = [
    { chave: 'receitas', nome: 'Entrou', Icone: ArrowDownLeft, tom: 'entrou' },
    { chave: 'despesas', nome: 'Saiu', Icone: ArrowUpRight, tom: 'saiu' },
  ]

  return (
    <section className="heroi" aria-label="Resumo do período" aria-busy={loading || undefined}>
      <div className="heroi__topo">
        <div>
          <p className="heroi__rotulo">{saldo < 0 ? `Faltou em ${periodo.rotulo}` : `Sobrou em ${periodo.rotulo}`}</p>
          <p className="heroi__valor">{formatCurrency(Math.abs(saldo))}</p>
          <p className="heroi__apoio">{falarVariacao(comparativo.saldo, { emReais: true, anterior })}</p>
        </div>
        <div className="heroi__numeros">
          {partes.map(({ chave, nome, Icone, tom }) => (
            <div key={chave} className="numero">
              <span className={`numero__icone numero__icone--${tom}`} aria-hidden="true">
                <Icone size={19} />
              </span>
              <span>
                <small>{nome}</small>
                <strong>{formatCurrency(Number(comparativo[chave].atual))}</strong>
                <small>{falarVariacao(comparativo[chave], { anterior })}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
      {itens.length ? (
        <Colunas itens={itens} rotulo="Entrou e saiu por mês" inicial={itens.findLastIndex((i) => !i.fraca)} />
      ) : null}
    </section>
  )
}
