import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as insightService from '@/services/insightService.js'
import { mensagemDeErro, mesDaUrl } from '@/utils/insightUtils.js'

/**
 * Estado da tela de Insights: mês (sincronizado com a URL), painel, evolução do score e as ações
 * (regenerar, aplicar e dispensar sugestão). Trocar de mês cancela a requisição anterior.
 */
export function useInsights() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mes = useMemo(() => mesDaUrl(searchParams.get('mes')), [searchParams])

  const [painel, setPainel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [regenerando, setRegenerando] = useState(false)
  const [pontosScore, setPontosScore] = useState([])
  const [processando, setProcessando] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia o carregamento do mês escolhido
    setLoading(true)
    setError(null)
    insightService
      .obterPainel({ mes }, { signal: controller.signal })
      .then((dados) => setPainel(dados))
      .catch((err) => {
        if (controller.signal.aborted) return
        setPainel(null)
        setError(mensagemDeErro(err, 'Não foi possível carregar os insights.'))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [mes, tentativa])

  // A evolução do score é dos últimos 30 dias, independente do mês escolhido. Falha aqui não derruba a tela.
  useEffect(() => {
    const controller = new AbortController()
    insightService
      .obterHistoricoScore({ dias: 30 }, { signal: controller.signal })
      .then((pontos) => setPontosScore(pontos))
      .catch(() => {})
    return () => controller.abort()
  }, [tentativa])

  const setMes = useCallback(
    (novo) => {
      setSearchParams(novo === mesDaUrl(null) ? {} : { mes: novo }, { replace: true })
    },
    [setSearchParams]
  )

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])

  /** Devolve `{ ok, erro }`: a tela decide como avisar. */
  const regenerar = useCallback(async () => {
    setRegenerando(true)
    try {
      setPainel(await insightService.regenerarPainel({ mes }))
      insightService
        .obterHistoricoScore({ dias: 30 })
        .then(setPontosScore)
        .catch(() => {})
      return { ok: true }
    } catch (err) {
      return { ok: false, erro: mensagemDeErro(err, 'Não foi possível gerar os insights agora.') }
    } finally {
      setRegenerando(false)
    }
  }, [mes])

  const mesDoPainel = painel?.mes

  // A resposta pode chegar depois de o usuário trocar de mês: só mexe no painel de origem.
  const atualizarSugestao = useCallback((mesAlvo, chave, resposta) => {
    setPainel((atual) =>
      atual && atual.mes === mesAlvo
        ? {
            ...atual,
            sugestoes: atual.sugestoes.map((s) =>
              s.chave === chave ? { ...s, status: resposta.status, referenciaId: resposta.referenciaId ?? null } : s
            ),
          }
        : atual
    )
  }, [])

  const aplicarSugestao = useCallback(
    async (chave) => {
      setProcessando(chave)
      try {
        const resposta = await insightService.aplicarSugestao({ mes: mesDoPainel, chave })
        atualizarSugestao(mesDoPainel, chave, resposta)
        return { ok: true, resposta }
      } catch (err) {
        return {
          ok: false,
          erro: mensagemDeErro(err, 'Não foi possível aplicar a sugestão.'),
          status: err.response?.status,
        }
      } finally {
        setProcessando(null)
      }
    },
    [mesDoPainel, atualizarSugestao]
  )

  const dispensarSugestao = useCallback(
    async (chave) => {
      setProcessando(chave)
      try {
        const resposta = await insightService.dispensarSugestao({ mes: mesDoPainel, chave })
        atualizarSugestao(mesDoPainel, chave, resposta)
        return { ok: true }
      } catch (err) {
        return { ok: false, erro: mensagemDeErro(err, 'Não foi possível dispensar a sugestão.') }
      } finally {
        setProcessando(null)
      }
    },
    [mesDoPainel, atualizarSugestao]
  )

  return {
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
  }
}
