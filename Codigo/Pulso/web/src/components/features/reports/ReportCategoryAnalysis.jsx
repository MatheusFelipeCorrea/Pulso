import { useEffect, useState } from 'react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Colunas } from '@/components/tela/Graficos.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import * as reportService from '@/services/reportService.js'
import { formatMesEixo, serieAtravessaAnos } from '@/utils/reportUtils.js'
import { falarVariacao } from './falas.js'

/**
 * Bloco de análise por categoria: o usuário escolhe a categoria e vê os gastos mês a mês.
 * Busca a série sob demanda; trocar categoria ou período cancela a busca anterior.
 */
export function ReportCategoryAnalysis({ categorias = [], params, anteriorRotulo, mesesDestaque = [] }) {
  const [escolhida, setEscolhida] = useState(null)
  const [estado, setEstado] = useState({ analise: null, loading: false, error: null })
  const [tentativa, setTentativa] = useState(0)

  const categoriaId = categorias.some((c) => c.id === escolhida) ? escolhida : (categorias[0]?.id ?? null)
  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    if (!categoriaId) return undefined
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia a busca da categoria escolhida
    setEstado((atual) => ({ ...atual, loading: true, error: null }))
    reportService
      .obterAnaliseCategoria(categoriaId, JSON.parse(paramsKey), { signal: controller.signal })
      .then((analise) => setEstado({ analise, loading: false, error: null }))
      .catch((err) => {
        if (controller.signal.aborted) return
        setEstado({
          analise: null,
          loading: false,
          error: err.response?.data?.message ?? 'Foi só a busca que falhou.',
        })
      })
    return () => controller.abort()
  }, [categoriaId, paramsKey, tentativa])

  const { analise, loading, error } = estado
  if (!categorias.length) return null

  const serie = analise?.serie ?? []
  const comAno = serieAtravessaAnos(serie)
  const itens = serie.map((m) => ({
    id: m.mes,
    nome: formatMesEixo(m.mes, comAno).toLowerCase(),
    fala: `${formatMesEixo(m.mes, true)}: ${formatCurrency(Number(m.valor))}`,
    fraca: mesesDestaque.length > 0 && !mesesDestaque.includes(m.mes),
    barras: [{ valor: Number(m.valor), cor: analise.categoria?.cor ?? 'var(--ds-mod-roxo)' }],
  }))

  return (
    <Quadro titulo="Uma categoria de perto" aria-busy={loading || undefined}>
      <div className="rel-categorias" role="group" aria-label="Categoria">
        {categorias.map((c) => (
          <Tooltip key={c.id} content={`${c.nome}, ${formatCurrency(Number(c.total))}`} bare>
            <button
              type="button"
              aria-label={c.nome}
              aria-pressed={c.id === categoriaId}
              onClick={() => setEscolhida(c.id)}
            >
              <Tile cor={c.cor} estilo={c.id === categoriaId ? 'cheio' : 'suave'} tamanho={44}>
                {resolveBadgeIcon(c.icone ?? 'Tag', { size: 20 })}
              </Tile>
              {c.id === categoriaId ? <span>{c.nome}</span> : null}
            </button>
          </Tooltip>
        ))}
      </div>
      {error ? (
        <ErrorState
          size="compact"
          title="Não consegui abrir essa categoria"
          message={error}
          onRetry={() => setTentativa((n) => n + 1)}
        />
      ) : !analise ? (
        <Skeleton variant="card" height={260} />
      ) : (
        <>
          <p className="rel-categoria__resumo">
            <strong>{formatCurrency(Number(analise.total))}</strong> no período,{' '}
            {formatCurrency(Number(analise.mediaMensal))} por mês.{' '}
            {falarVariacao(analise, { anterior: anteriorRotulo })}.
          </p>
          <Colunas
            itens={itens}
            rotulo={`Gastos com ${analise.categoria.nome} por mês`}
            inicial={itens.findLastIndex((i) => !i.fraca)}
          />
        </>
      )}
    </Quadro>
  )
}
