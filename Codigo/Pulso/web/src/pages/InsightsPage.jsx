import { Link, useNavigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { InsightsDestaque } from '@/components/features/insights/InsightsDestaque.jsx'
import {
  InsightsAssinaturas,
  InsightsAtencao,
  InsightsCategorias,
  InsightsDestinos,
  InsightsMeses,
  InsightsMetas,
  InsightsNota,
  InsightsPrevisao,
  InsightsProjecoes,
} from '@/components/features/insights/InsightsQuadros.jsx'
import { InsightsSugestoes } from '@/components/features/insights/InsightsSugestoes.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { EscolherMes } from '@/components/tela/EscolherMes.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { useInsights } from '@/hooks/useInsights.js'
import { mesMinimo, PERGUNTA_CONTEUDOS, rotuloMes } from '@/utils/insightUtils.js'

const formatarAtualizacao = (iso) => {
  if (!iso) return null
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return null
  return data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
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
  const acoesBloqueadas = ocupado || painel?.mes !== mes
  const atualizadoEm = formatarAtualizacao(painel?.atualizadoEm)

  const aoRegenerar = async () => {
    const resultado = await regenerar()
    if (resultado.ok) toast.success('Li seu mês de novo')
    else toast.error(resultado.erro)
  }

  const aoAplicar = async (sugestao) => {
    const resultado = await aplicarSugestao(sugestao.chave)
    if (resultado.ok) toast.success(resultado.resposta.jaAplicada ? 'Essa já tinha sido aplicada' : 'Pronto, apliquei')
    return resultado
  }

  const aoDispensar = async (sugestao) => {
    const resultado = await dispensarSugestao(sugestao.chave)
    if (resultado.ok) toast.success('Tirei essa da lista')
    else toast.error(resultado.erro)
  }

  return (
    <Tela
      titulo="Insights"
      aria-busy={ocupado}
      acoes={
        <>
          <EscolherMes
            periodo={mes}
            onChange={setMes}
            disabled={regenerando}
            minimo={mesMinimo()}
            rotulo="Mês dos insights"
          />
          <Tooltip content="Lê seu mês de novo, com o que você anotou até agora" position="bottom">
            <Button
              variant="outline"
              leftIcon={<RefreshCw size={18} />}
              onClick={aoRegenerar}
              loading={regenerando}
              disabled={loading || Boolean(error)}
            >
              Ler de novo
            </Button>
          </Tooltip>
        </>
      }
    >
      {loading && !painel ? (
        <>
          <Skeleton variant="card" height={300} />
          <div className="duas">
            <Skeleton variant="card" height={320} />
            <Skeleton variant="card" height={320} />
          </div>
        </>
      ) : null}

      {error ? (
        <ErrorState title="Não consegui ler seu mês" message={error} onRetry={recarregar} loading={loading} />
      ) : null}

      {!loading && painel && semDados ? (
        <EmptyState
          title={`Nada anotado em ${rotuloMes(mes)}`}
          description="Anota o que entrou e saiu que eu te conto como foi o mês."
          action={{ label: 'Ir para transações', onClick: () => navigate('/transactions') }}
        />
      ) : null}

      {painel && !semDados ? (
        <div className={`ins-corpo${ocupado ? ' ins-corpo--trocando' : ''}`}>
          <InsightsDestaque painel={painel} />
          <p className="ins-origem">
            {painel.geradoPor === 'ia'
              ? 'O texto é de IA, os números são calculados com o que você anotou.'
              : 'A IA não tava disponível, então o texto saiu das minhas regras. Os números são os mesmos.'}
            {atualizadoEm ? ` Li seu mês em ${atualizadoEm}.` : ''}
            {somenteLeitura ? ' É um mês que já passou, então as sugestões são só pra consultar.' : ''}
          </p>

          <div className="duas">
            {painel.mesAtual ? <InsightsPrevisao previsao={painel.previsao} /> : null}
            <InsightsNota score={painel.score} pontos={pontosScore} />
            {painel.mesAtual && painel.previsao ? null : <InsightsMeses serie={painel.serie} mes={painel.mes} />}
          </div>

          <InsightsSugestoes
            sugestoes={painel.sugestoes}
            somenteLeitura={somenteLeitura}
            desabilitada={acoesBloqueadas}
            processando={processando}
            onAplicar={aoAplicar}
            onDispensar={aoDispensar}
          />

          <InsightsAtencao alertas={painel.alertas} anomalias={painel.anomalias} />

          <div className="duas">
            <InsightsCategorias painel={painel} />
            <InsightsDestinos estabelecimentos={painel.estabelecimentos} destinos={painel.destinos} />
          </div>

          <div className="duas">
            {painel.mesAtual && painel.previsao ? <InsightsMeses serie={painel.serie} mes={painel.mes} /> : null}
            <InsightsAssinaturas assinaturas={painel.assinaturas} painel={painel} />
            <InsightsMetas impacto={painel.impactoMetas} />
          </div>

          <InsightsProjecoes projecoes={painel.projecoes} />

          <section className="faixa faixa--suave ins-pergunta">
            <Pulsinho humor="curioso" tamanho={74} />
            <div className="faixa__texto">
              <strong>Quer entender mais?</strong>
              <p>Me pede vídeos e conteúdos que combinam com seus gastos.</p>
            </div>
            <Link
              className="btn-heroi ins-pergunta__ir"
              to={`/chatbot?pergunta=${encodeURIComponent(PERGUNTA_CONTEUDOS)}`}
            >
              Pedir ao Pulsinho
            </Link>
          </section>
        </div>
      ) : null}
    </Tela>
  )
}
