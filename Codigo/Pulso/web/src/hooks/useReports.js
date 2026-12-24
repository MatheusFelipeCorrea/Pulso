import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as reportService from '@/services/reportService.js'
import { filtroFromSearchParams, filtroParaParams } from '@/utils/reportUtils.js'

/**
 * Estado da tela de Relatórios: filtro de período (sincronizado com a URL) e o resumo da API.
 * Trocar o filtro cancela a requisição anterior.
 */
export function useReports() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filtro = useMemo(() => filtroFromSearchParams(searchParams), [searchParams])
  const params = useMemo(() => filtroParaParams(filtro), [filtro])
  const paramsKey = JSON.stringify(params)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia o carregamento do período escolhido
    setLoading(true)
    setError(null)
    reportService
      .obterResumo(JSON.parse(paramsKey), { signal: controller.signal })
      .then((payload) => setData(payload))
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err.response?.data?.message ?? 'Não foi possível carregar o relatório.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [paramsKey, tentativa])

  const setFiltro = useCallback(
    (novo) => {
      setSearchParams(filtroParaParams({ ...filtro, ...novo }), { replace: true })
    },
    [filtro, setSearchParams]
  )

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])

  return { filtro, params, setFiltro, data, loading, error, recarregar }
}
