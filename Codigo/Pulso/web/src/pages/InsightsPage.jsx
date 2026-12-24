import { Link, useNavigate } from 'react-router-dom'
import { BotMessageSquare, RefreshCw, Sparkles, Wand2 } from 'lucide-react'
import { useInsights } from '@/hooks/useInsights.js'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { InsightsMonthNav } from '@/components/features/insights/InsightsMonthNav.jsx'
import { HealthScoreCard } from '@/components/features/insights/HealthScoreCard/HealthScoreCard.jsx'
import { MonthlySummary } from '@/components/features/insights/MonthlySummary/MonthlySummary.jsx'
import { CategoryComparison } from '@/components/features/insights/CategoryComparison/CategoryComparison.jsx'
import { PredictiveAlerts } from '@/components/features/insights/PredictiveAlerts/PredictiveAlerts.jsx'
import { SuggestionsList } from '@/components/features/insights/SuggestionsList/SuggestionsList.jsx'
import { ForecastCard } from '@/components/features/insights/ForecastCard.jsx'
import { ProjectionsCard } from '@/components/features/insights/ProjectionsCard.jsx'
import { AnomaliesCard } from '@/components/features/insights/AnomaliesCard.jsx'
import { GoalImpactCard } from '@/components/features/insights/GoalImpactCard.jsx'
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
    <div className="insights-grid" aria-hidden>
      <Skeleton variant="card" height={320} className="insights-area--score" />
      <Skeleton variant="card" height={320} className="insights-area--summary" />
      <Skeleton variant="card" height={200} className="insights-area--alerts" />
      <Skeleton variant="card" height={200} className="insights-area--suggestions" />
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
  const somenteLeitura = painel ? !painel.mesAtual : false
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
          <p>{painel ? `Seu ${rotuloMes(mes)} em perspectiva` : 'Entenda para onde o seu dinheiro está indo'}</p>
        </div>
        <div className="insights-page__actions">
          <InsightsMonthNav mes={mes} onChange={setMes} disabled={regenerando} />
          <Button
            variant="outline"
            leftIcon={<RefreshCw size={16} />}
            onClick={aoRegenerar}
            loading={regenerando}
            disabled={loading || Boolean(error)}
          >
            Regenerar
          </Button>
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
        <div className={`insights-grid${loading || regenerando ? ' insights-grid--refreshing' : ''}`}>
          <HealthScoreCard score={painel.score} pontos={pontosScore} />
          <MonthlySummary resumo={painel.resumo} />
          {painel.mesAtual ? <ForecastCard previsao={painel.previsao} /> : null}
          <PredictiveAlerts alertas={painel.alertas} />
          <SuggestionsList
            sugestoes={painel.sugestoes}
            somenteLeitura={somenteLeitura}
            processando={processando}
            onAplicar={aoAplicar}
            onDispensar={aoDispensar}
          />
          <GoalImpactCard impacto={painel.impactoMetas} />
          <CategoryComparison categorias={painel.categorias} />
          <ProjectionsCard projecoes={painel.projecoes} />
          <AnomaliesCard anomalias={painel.anomalias} assinaturas={painel.assinaturas} />

          <section className="insights-card insights-cta insights-area--cta" aria-labelledby="insights-cta-titulo">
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
