import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightsScoreGauge } from './InsightsScoreGauge.jsx'
import { fraseDaRenda, leituraDoMes, rendaDoPainel, textoPercentual, textoVariacao } from '@/utils/insightUtils.js'

function Numero({ rotulo, valor, hint, tom, icone }) {
  return (
    <div className={`insights-renda__kpi insights-renda__kpi--${tom}`}>
      <span className="insights-renda__kpi-icon" aria-hidden>{icone}</span>
      <div>
        <span>{rotulo}</span>
        <strong>{formatCurrency(valor)}</strong>
        {hint ? <small>{hint}</small> : null}
      </div>
    </div>
  )
}

/** Primeira leitura do mês: renda, quanto dela já foi gasto e o score. */
export function IncomeHero({ painel, pontos = [] }) {
  if (!painel?.resumo) return null
  const { resumo, score } = painel
  const renda = rendaDoPainel(painel)
  const gasto = renda.gastoSobreRenda ?? 0
  const largura = Math.min(gasto, 100)
  const estourou = gasto > 100
  const maior = (painel.categorias ?? []).find((c) => c.atual > 0)
  const maiorPct =
    maior && renda.valor > 0
      ? Math.round(((maior.percentualDaRenda ?? (maior.atual / renda.valor) * 100) + Number.EPSILON) * 10) / 10
      : null
  const leitura = leituraDoMes(painel)

  return (
    <section className="insights-renda" aria-labelledby="insights-renda-titulo">
      <div className="insights-renda__copy">
        <p className="insights-renda__kicker">Sua renda neste mês</p>
        <h2 id="insights-renda-titulo">
          {fraseDaRenda({ renda: renda.valor, despesas: resumo.despesas, saldo: resumo.saldo })}
        </h2>
        {maior && maiorPct != null ? (
          <p className="insights-renda__lead">
            O maior destino foi <strong>{maior.nome}</strong>, com {formatCurrency(maior.atual)} —{' '}
            {textoPercentual(maiorPct)} da renda.
          </p>
        ) : (
          <p className="insights-renda__lead">Os números abaixo usam o que entrou e o que saiu neste mês.</p>
        )}
        {renda.fonte === 'planejada' ? (
          <p className="insights-note">Ainda não entrou receita neste mês. A comparação usa a renda planejada.</p>
        ) : null}
        {leitura ? <p className="insights-renda__leitura">{leitura}</p> : null}

        <div
          className="insights-renda__meter"
          role="img"
          aria-label={`${textoPercentual(gasto)} da renda já foi gasto`}
        >
          <div className="insights-renda__meter-top">
            <span>Quanto da renda já foi gasto</span>
            <strong className={estourou ? 'insights-neg' : undefined}>{textoPercentual(gasto)}</strong>
          </div>
          <div className="insights-renda__track">
            <span
              className={`insights-renda__fill${estourou ? ' insights-renda__fill--over' : ''}`}
              style={{ width: `${estourou ? 100 : largura}%` }}
            />
          </div>
          {estourou ? (
            <p className="insights-note">Passou de 100% da renda. A barra cheia marca o limite do que entrou.</p>
          ) : null}
        </div>

        <div className="insights-renda__kpis">
          <Numero
            rotulo="Entrou"
            valor={resumo.receitas}
            hint={textoVariacao(resumo.variacaoReceitas)}
            tom="in"
            icone={<ArrowUpRight size={16} />}
          />
          <Numero
            rotulo="Saiu"
            valor={resumo.despesas}
            hint={textoVariacao(resumo.variacaoDespesas)}
            tom="out"
            icone={<ArrowDownRight size={16} />}
          />
          <Numero
            rotulo={resumo.saldo < 0 ? 'Faltou' : 'Sobrou'}
            valor={resumo.saldo}
            tom={resumo.saldo < 0 ? 'out' : 'keep'}
            icone={<Wallet size={16} />}
          />
        </div>
      </div>

      {score ? (
        <aside className="insights-renda__score">
          <InsightsScoreGauge score={score.score} label={score.label} />
          <p>
            Nota do mês: {score.score} de 100 · {score.label || 'em análise'}
          </p>
          {pontos.length >= 2 ? <span className="insights-muted">Score acompanhado nos últimos 30 dias.</span> : null}
        </aside>
      ) : null}
    </section>
  )
}
