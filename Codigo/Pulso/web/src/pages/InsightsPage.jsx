import { Link, useNavigate } from 'react-router-dom'
import { BotMessageSquare, RefreshCw, Sparkles, Wand2 } from 'lucide-react'
import { useInsights } from '@/hooks/useInsights.js'
import { useInsightsPairHeight } from '@/hooks/useInsightsPairHeight.js'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { InsightsMonthNav } from '@/components/features/insights/InsightsMonthNav.jsx'
import { HealthScoreCard } from '@/components/features/insights/HealthScoreCard/HealthScoreCard.jsx'
import { CategoryComparison } from '@/components/features/insights/CategoryComparison/CategoryComparison.jsx'
import { PredictiveAlerts } from '@/components/features/insights/PredictiveAlerts/PredictiveAlerts.jsx'
import { SuggestionsList } from '@/components/features/insights/SuggestionsList/SuggestionsList.jsx'
import { ForecastCard } from '@/components/features/insights/ForecastCard.jsx'
import { ProjectionsCard } from '@/components/features/insights/ProjectionsCard.jsx'
import { AnomaliesCard } from '@/components/features/insights/AnomaliesCard.jsx'
import { GoalImpactCard } from '@/components/features/insights/GoalImpactCard.jsx'
import { MonthSeriesCard } from '@/components/features/insights/MonthSeriesCard.jsx'
import { IncomeHero } from '@/components/features/insights/IncomeHero.jsx'
import { SpendingMap } from '@/components/features/insights/SpendingMap.jsx'
import { DestinationsCard } from '@/components/features/insights/DestinationsCard.jsx'
import { BottlenecksCard } from '@/components/features/insights/BottlenecksCard.jsx'
import { PERGUNTA_CONTEUDOS, rotuloMes } from '@/utils/insightUtils.js'

const formatarAtualizacao = (iso) => {
  if (!iso) return null
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return null
  return data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function OrigemBadge({ geradoPor }) {
  const ia = geradoPor === 'ia'
  return (
    <Tooltip
      position="bottom"
      content={
        ia
          ? 'Os textos foram escritos por IA. Todos os números são calculados pelo Pulso com os seus dados.'
          : 'A IA estava indisponível, então os textos foram montados por regras. Os números são os mesmos.'
      }
    >
      <Badge variant={ia ? 'primary' : 'neutral'} icon={ia ? <Sparkles size={12} /> : <Wand2 size={12} />}>
        {ia ? 'Gerado com IA' : 'Gerado por regras'}
      </Badge>
    </Tooltip>
  )
}

function InsightsSkeleton() {
  return (
    <div className="insights-conteudo" aria-hidden>
      <Skeleton variant="card" height={280} />
      <Skeleton variant="card" height={120} />
      <div className="insights-grid">
        <Skeleton variant="card" height={280} />
        <Skeleton variant="card" height={280} />
      </div>
      <Skeleton variant="card" height={240} />
    </div>
  )
}

export default function InsightsPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const {
    mes,
    setMes,
    painel,
    loading,
    error,
    recarregar,
    regenerando,
    regenerar,
    pontosScore,
    processando,
    aplicarSugestao,
    dispensarSugestao,
  } = useInsights()

  const ocupado = loading || regenerando
  const semDados = Boolean(painel?.semDados)
  useInsightsPairHeight(Boolean(painel && !semDados), painel)
  const somenteLeitura = painel ? !painel.mesAtual : false
  const acoesBloqueadas = ocupado || painel?.mes !== mes
  const atualizadoEm = formatarAtualizacao(painel?.atualizadoEm)

  const aoRegenerar = async () => {
    const resultado = await regenerar()
    if (resultado.ok) toast.success('Insights atualizados.')
    else toast.error(resultado.erro)
  }

  const aoAplicar = async (sugestao) => {
    const resultado = await aplicarSugestao(sugestao.chave)
    if (resultado.ok)
      toast.success(resultado.resposta.jaAplicada ? 'Esta sugestão já tinha sido aplicada.' : 'Sugestão aplicada!')
    return resultado
  }

  const aoDispensar = async (sugestao) => {
    const resultado = await dispensarSugestao(sugestao.chave)
    if (resultado.ok) toast.success('Sugestão dispensada.')
    else toast.error(resultado.erro)
  }

  return (
    <div className="insights-page" aria-busy={ocupado}>
      <header className="insights-page__header">
        <div className="insights-page__intro">
          <h1>Insights</h1>
          <p>
            {painel ? `O que a sua renda sustentou em ${rotuloMes(mes)}` : 'Entenda para onde a sua renda está indo'}
          </p>
        </div>
        <div className="insights-page__actions">
          <InsightsMonthNav mes={mes} onChange={setMes} disabled={regenerando} />
          <Tooltip content="Gera de novo a leitura deste mês com os seus dados atuais" position="bottom">
            <Button
              variant="outline"
              leftIcon={<RefreshCw size={16} />}
              onClick={aoRegenerar}
              loading={regenerando}
              disabled={loading || Boolean(error)}
            >
              Regenerar
            </Button>
          </Tooltip>
        </div>
      </header>

      {painel && !semDados ? (
        <div className="insights-page__meta">
          <OrigemBadge geradoPor={painel.geradoPor} />
          {atualizadoEm ? <span className="insights-muted">Atualizado em {atualizadoEm}</span> : null}
          {somenteLeitura ? <span className="insights-muted">Mês passado: sugestões só para consulta.</span> : null}
        </div>
      ) : null}

      {loading && !painel ? <InsightsSkeleton /> : null}

      {error ? (
        <ErrorState
          variant="inline"
          title="Não foi possível carregar os insights"
          message={error}
          onRetry={recarregar}
        />
      ) : null}

      {!loading && painel && semDados ? (
        <EmptyState
          icon={<Sparkles strokeWidth={1.5} />}
          title={`Sem movimentações em ${rotuloMes(mes)}`}
          description="Registre receitas e despesas para o Pulso montar a análise do mês."
          action={{ label: 'Ir para transações', onClick: () => navigate('/transactions') }}
        />
      ) : null}

      {painel && !semDados ? (
        <div className={`insights-conteudo${loading || regenerando ? ' insights-conteudo--refreshing' : ''}`}>
          <IncomeHero painel={painel} pontos={pontosScore} />

          <section className="insights-bloco" aria-labelledby="insights-bloco-destinos">
            <h2 id="insights-bloco-destinos" className="insights-bloco__titulo">
              Para onde o dinheiro foi
            </h2>
            <div className="insights-grid">
              <SpendingMap painel={painel} />
              <DestinationsCard estabelecimentos={painel.estabelecimentos} destinos={painel.destinos} />
            </div>
          </section>

          <section className="insights-bloco" aria-labelledby="insights-bloco-peso">
            <h2 id="insights-bloco-peso" className="insights-bloco__titulo">
              O que está pesando
            </h2>
            <div className="insights-grid">
              <BottlenecksCard painel={painel} />
              <AnomaliesCard anomalias={painel.anomalias} assinaturas={painel.assinaturas} />
            </div>
            <PredictiveAlerts alertas={painel.alertas} />
          </section>

          <section className="insights-bloco" aria-labelledby="insights-bloco-acoes">
            <h2 id="insights-bloco-acoes" className="insights-bloco__titulo">
              O que dá para fazer agora
            </h2>
            <SuggestionsList
              sugestoes={painel.sugestoes}
              somenteLeitura={somenteLeitura}
              desabilitada={acoesBloqueadas}
              processando={processando}
              onAplicar={aoAplicar}
              onDispensar={aoDispensar}
            />
            <GoalImpactCard impacto={painel.impactoMetas} />
          </section>

          <section className="insights-bloco" aria-labelledby="insights-bloco-ritmo">
            <h2 id="insights-bloco-ritmo" className="insights-bloco__titulo">
              Ritmo e fechamento
            </h2>
            <MonthSeriesCard serie={painel.serie} mes={painel.mes} />
            {painel.mesAtual ? <ForecastCard previsao={painel.previsao} /> : null}
            <HealthScoreCard score={painel.score} pontos={pontosScore} />
          </section>

          <section className="insights-bloco" aria-labelledby="insights-bloco-olhar">
            <h2 id="insights-bloco-olhar" className="insights-bloco__titulo">
              Comparar e projetar
            </h2>
            <CategoryComparison categorias={painel.categorias} />
            <ProjectionsCard projecoes={painel.projecoes} />
          </section>

          <section className="insights-card insights-cta" aria-labelledby="insights-cta-titulo">
            <span className="insights-cta__icon" aria-hidden>
              <BotMessageSquare size={22} />
            </span>
            <div className="insights-cta__text">
              <h2 id="insights-cta-titulo" className="insights-card__title">
                Quer conteúdos para melhorar suas finanças?
              </h2>
              <p className="insights-muted">
                Peça ao assistente: ele sugere vídeos e conteúdos de educação financeira com base nos seus gastos.
              </p>
            </div>
            <Link className="insights-cta__link" to={`/chatbot?pergunta=${encodeURIComponent(PERGUNTA_CONTEUDOS)}`}>
              Pedir ao assistente
            </Link>
          </section>
        </div>
      ) : null}
    </div>
  )
}
