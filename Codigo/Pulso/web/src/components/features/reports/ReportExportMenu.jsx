import { createElement, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2, Sheet } from 'lucide-react'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { useAppSelector } from '@/store/hooks'
import { listarTransacoesExportacao } from '@/services/reportService.js'
import { nomeArquivo } from '@/utils/reports/reportExportFormat.js'
import { baixarArquivo } from '@/utils/reports/downloadArquivo.js'

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const ERRO_PADRAO = 'Não foi possível exportar. Tente novamente.'

const OPCOES = [
  {
    id: 'pdf',
    rotulo: 'Relatório em PDF',
    descricao: 'Resumo, gráficos e tabelas',
    Icone: FileText,
  },
  {
    id: 'xlsx',
    rotulo: 'Planilha Excel',
    descricao: 'Abas com todos os dados',
    Icone: FileSpreadsheet,
  },
  {
    id: 'csv',
    rotulo: 'Transações em CSV',
    descricao: 'Para importar em outra ferramenta',
    Icone: Sheet,
  },
]

async function carregarImagens(resumo) {
  const { gerarImagensGraficos } = await import('@/utils/reports/reportChartImages.js')
  return gerarImagensGraficos(resumo)
}

async function carregarLogo() {
  const { carregarLogoPulso } = await import('@/utils/reports/reportChartImages.js')
  return carregarLogoPulso()
}

async function buscarTransacoes(params, signal) {
  const { transacoes } = await listarTransacoesExportacao(params, { signal })
  return transacoes ?? []
}

const exportadores = {
  async pdf({ resumo, filtro, usuario }) {
    const [{ pdf }, { ReportPdfDocument }, graficos, logo] = await Promise.all([
      import('@react-pdf/renderer'),
      import('@/utils/reports/reportPdfDocument.jsx'),
      carregarImagens(resumo),
      carregarLogo(),
    ])
    const blob = await pdf(createElement(ReportPdfDocument, { resumo, usuario, graficos, logo })).toBlob()
    return { blob, nome: nomeArquivo('pulso-relatorio', filtro, 'pdf') }
  },

  async xlsx({ resumo, filtro, params, usuario, signal }) {
    const [modulo, { montarWorkbookRelatorio, gerarBufferRelatorio }, logo, transacoes] = await Promise.all([
      import('exceljs'),
      import('@/utils/reports/reportXlsxWorkbook.js'),
      carregarLogo(),
      buscarTransacoes(params, signal),
    ])
    const ExcelJS = modulo.default ?? modulo
    const workbook = montarWorkbookRelatorio(ExcelJS, {
      resumo,
      transacoes,
      usuario,
      logo,
    })
    const buffer = await gerarBufferRelatorio(workbook)
    return {
      blob: new Blob([buffer], { type: MIME_XLSX }),
      nome: nomeArquivo('pulso-relatorio', filtro, 'xlsx'),
    }
  },

  async csv({ filtro, params, signal }) {
    const transacoes = await buscarTransacoes(params, signal)
    if (!transacoes.length) return null
    const { gerarCsvTransacoes } = await import('@/utils/reports/reportCsv.js')
    const blob = new Blob([gerarCsvTransacoes(transacoes)], {
      type: 'text/csv;charset=utf-8',
    })
    return { blob, nome: nomeArquivo('pulso-transacoes', filtro, 'csv') }
  },
}

/** Botão "Exportar" do cabeçalho de Relatórios: PDF, Excel ou CSV do período (FEAT-102). */
export function ReportExportMenu({ filtro, params, resumo, disabled = false }) {
  const [aberto, setAberto] = useState(false)
  const [exportando, setExportando] = useState(null)
  const raizRef = useRef(null)
  const gatilhoRef = useRef(null)
  const itensRef = useRef([])
  const emExecucaoRef = useRef(false)
  const cancelamentoRef = useRef(null)
  const toast = useToast()
  const usuario = useAppSelector((state) => state.auth.user)?.nome ?? ''

  const fechar = useCallback((devolverFoco = false) => {
    setAberto(false)
    if (devolverFoco) gatilhoRef.current?.focus()
  }, [])

  // Sair da tela no meio da exportação cancela a busca e não baixa nada depois.
  useEffect(() => () => cancelamentoRef.current?.abort(), [])

  useEffect(() => {
    if (!aberto) return undefined
    itensRef.current[0]?.focus()
    const fecharFora = (e) => {
      if (raizRef.current && !raizRef.current.contains(e.target)) fechar()
    }
    document.addEventListener('mousedown', fecharFora)
    return () => document.removeEventListener('mousedown', fecharFora)
  }, [aberto, fechar])

  const navegar = (e) => {
    const itens = itensRef.current.filter(Boolean)
    const atual = itens.indexOf(document.activeElement)
    const mover = {
      ArrowDown: (atual + 1) % itens.length,
      ArrowUp: (atual - 1 + itens.length) % itens.length,
      Home: 0,
      End: itens.length - 1,
    }
    if (e.key in mover) {
      e.preventDefault()
      itens[mover[e.key]]?.focus()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      fechar(true)
    } else if (e.key === 'Tab') {
      fechar()
    }
  }

  const exportar = async (formato) => {
    // Trava síncrona: o estado `exportando` só vale no próximo render, e um duplo clique
    // no mesmo instante dispararia duas exportações.
    if (emExecucaoRef.current) return
    emExecucaoRef.current = true
    fechar(true)
    setExportando(formato)
    const cancelamento = new AbortController()
    cancelamentoRef.current = cancelamento
    try {
      const arquivo = await exportadores[formato]({
        resumo,
        filtro,
        params,
        usuario,
        signal: cancelamento.signal,
      })
      if (cancelamento.signal.aborted) return
      if (!arquivo) {
        toast.info('Nada para exportar neste período')
        return
      }
      baixarArquivo(arquivo.blob, arquivo.nome)
      toast.success(arquivo.nome, 'Relatório exportado')
    } catch (err) {
      if (cancelamento.signal.aborted) return
      toast.error(err?.response?.data?.message ?? ERRO_PADRAO, 'Falha na exportação')
    } finally {
      if (cancelamentoRef.current === cancelamento) cancelamentoRef.current = null
      emExecucaoRef.current = false
      setExportando(null)
    }
  }

  /** Com o menu fechado, as setas abrem a lista (padrão de botão de menu). */
  const abrirComSetas = (e) => {
    if (aberto || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
    e.preventDefault()
    setAberto(true)
  }

  const ocupado = exportando !== null

  return (
    <div className="reports-export" ref={raizRef}>
      <button
        ref={gatilhoRef}
        type="button"
        className="reports-export__trigger"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? 'reports-export-menu' : undefined}
        disabled={disabled || ocupado}
        onClick={() => setAberto((v) => !v)}
        onKeyDown={abrirComSetas}
      >
        {ocupado ? (
          <Loader2 size={16} className="reports-export__spin" aria-hidden />
        ) : (
          <Download size={16} aria-hidden />
        )}
        <span>{ocupado ? 'Exportando…' : 'Exportar'}</span>
        <ChevronDown size={14} className="reports-export__chevron" aria-hidden />
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {ocupado ? 'Gerando arquivo de exportação' : ''}
      </span>

      {aberto && (
        <ul
          id="reports-export-menu"
          className="reports-export__menu"
          role="menu"
          aria-label="Formatos de exportação"
          onKeyDown={navegar}
        >
          {OPCOES.map(({ id, rotulo, descricao, Icone }, i) => (
            <li key={id} role="none">
              <button
                ref={(el) => {
                  itensRef.current[i] = el
                }}
                type="button"
                role="menuitem"
                className="reports-export__item"
                onClick={() => exportar(id)}
              >
                <span className={`reports-export__icon reports-export__icon--${id}`} aria-hidden>
                  <Icone size={16} />
                </span>
                <span className="reports-export__text">
                  <strong>{rotulo}</strong>
                  <small>{descricao}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
