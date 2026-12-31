import { useCallback, useEffect, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { cn } from '@/design-system/utils/cn.js'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { EscolherRecurso } from '@/components/tela/Escolhas.jsx'
import { ImportColumnMappingStep } from '@/components/features/dashboard/ImportColumnMappingStep.jsx'
import { ImportPreviewStep } from '@/components/features/dashboard/ImportPreviewStep.jsx'
import { useTransactionFilterOptions } from '@/hooks/useTransactionFilterOptions.js'
import * as importService from '@/services/importService.js'
import {
  formatImportFormats,
  getImportStatementType,
  IMPORT_STATEMENT_ACCEPT,
  IMPORT_STATEMENT_TYPES,
  isImportFileAllowed,
} from '@/utils/importStatementTypes.js'
import { Extrato } from '@/components/illustrations/desenhos/Extrato.jsx'

const PASSOS = {
  pick: { titulo: 'Importar extrato', texto: 'Eu leio, você confere e só depois entra.', tamanho: 'lg' },
  mapping: { titulo: 'O que é cada coluna?', texto: 'Esse arquivo eu ainda não conhecia.', tamanho: 'md' },
  preview: { titulo: 'Confere antes de entrar', texto: 'Nada é gravado sem a sua confirmação.', tamanho: 'xl' },
  manual: { titulo: 'Quanto você tem?', tamanho: 'md' },
}

export function ImportStatementModal({ isOpen, onClose, onImported }) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const selectedTypeRef = useRef(null)

  const [step, setStep] = useState('pick')
  const [loading, setLoading] = useState(false)
  const [origem, setOrigem] = useState(null)
  const [arquivo, setArquivo] = useState(null)
  const [mapeamento, setMapeamento] = useState({})
  const [colunasDisponiveis, setColunasDisponiveis] = useState([])
  const [linhas, setLinhas] = useState([])
  const [resumo, setResumo] = useState(null)
  const [saldoManual, setSaldoManual] = useState(0)
  const [tipoManual, setTipoManual] = useState(null)
  const [arrastando, setArrastando] = useState(false)

  const { data: opcoesFiltro } = useTransactionFilterOptions({ enabled: isOpen })
  const categorias = opcoesFiltro?.categorias ?? []

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- memoização manual mantida; o React Compiler apenas pula a otimização
  const reset = useCallback(() => {
    setStep('pick')
    setLoading(false)
    setOrigem(null)
    setArquivo(null)
    setMapeamento({})
    setColunasDisponiveis([])
    setLinhas([])
    setResumo(null)
    setSaldoManual(0)
    setTipoManual(null)
    setArrastando(false)
    selectedTypeRef.current = null
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    if (!isOpen) reset()
  }, [isOpen, reset])

  const analisar = async ({ file, type, mapping = {} }) => {
    setLoading(true)
    try {
      const resultado = await importService.analisarExtrato({
        arquivo: file,
        origem: type.id,
        mapeamento: Object.keys(mapping).length ? mapping : undefined,
      })

      if (resultado.precisaMapeamento) {
        setOrigem(type.id)
        setArquivo(file)
        setColunasDisponiveis(resultado.colunasDisponiveis ?? [])
        setMapeamento({})
        setStep('mapping')
        return
      }

      setOrigem(resultado.origem)
      setArquivo(file)
      setLinhas(resultado.linhas ?? [])
      setResumo({
        totalDetectadas: resultado.totalDetectadas,
        duplicatas: resultado.duplicatas,
        parser: resultado.parser,
        arquivo: resultado.arquivo,
        saldoExtrato: resultado.saldoExtrato ?? null,
      })
      setStep('preview')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Não foi possível analisar o arquivo')
    } finally {
      setLoading(false)
    }
  }

  const processFile = (file, type) => {
    if (!file || !type) return

    if (!isImportFileAllowed(file, type.id)) {
      toast.error(`Use um arquivo ${formatImportFormats()} para ${type.label}.`)
      return
    }

    setOrigem(type.id)
    setArquivo(file)
    analisar({ file, type })
  }

  const handleImportPdf = (type) => {
    selectedTypeRef.current = type
    const input = fileInputRef.current
    if (!input) return
    input.accept = type.accept
    input.value = ''
    input.click()
  }

  const handleFileInput = (event) => {
    const type = selectedTypeRef.current
    processFile(event.target.files?.[0], type)
    event.target.value = ''
    selectedTypeRef.current = null
  }

  const handleManualClick = (type) => {
    setOrigem(type.id)
    setTipoManual(type)
    setSaldoManual(0)
    setStep('manual')
  }

  const handleConfirm = async ({ saldoExtratoOverride = null } = {}) => {
    const origemImportacao = origem ?? (linhas[0]?.recurso === 'DINHEIRO' ? 'CONTA' : linhas[0]?.recurso) ?? null

    if (!origemImportacao) {
      toast.error('Origem da importação não identificada. Volte e selecione o tipo de extrato.')
      return
    }

    const saldoExtrato = saldoExtratoOverride ?? resumo?.saldoExtrato ?? null

    setLoading(true)
    try {
      const resultado = await importService.confirmarImportacao({
        origem: origemImportacao,
        linhas: saldoExtratoOverride != null && step === 'manual' ? [] : linhas,
        saldoExtrato,
      })

      const partes = []
      if (resultado.importadas > 0) {
        partes.push(
          `${resultado.importadas} ${resultado.importadas === 1 ? 'transação' : 'transações'} registrada${resultado.importadas === 1 ? '' : 's'}`
        )
      }
      if (resultado.ajusteSaldo) {
        partes.push(`saldo ajustado para R$ ${Number(resultado.saldoExtrato).toFixed(2).replace('.', ',')}`)
      }
      toast.success(partes.join(', ') || 'Importação concluída')

      if (resultado.importadas > 0) {
        toast.info('As mais antigas aparecem em Transações quando você muda o período.', null, 8000)
      }
      onImported?.()
      onClose?.()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Erro ao confirmar importação')
    } finally {
      setLoading(false)
    }
  }

  const tipoAtual = tipoManual ?? getImportStatementType(origem) ?? IMPORT_STATEMENT_TYPES[0]
  const passo = PASSOS[step]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={passo.tamanho}
      capa={{
        titulo: passo.titulo,
        texto:
          step === 'manual'
            ? tipoAtual.id === 'CONTA'
              ? 'O saldo que o app do banco mostra agora.'
              : `O saldo que o app do ${tipoAtual.label} mostra agora.`
            : passo.texto,
        cor: 'azul',
        desenho: <Extrato />,
      }}
    >
      {step === 'pick' ? (
        <CorpoDaJanela
          rodape={
            <>
              <Button variant="outline" disabled={loading} onClick={() => handleManualClick(tipoAtual)}>
                Informar saldo
              </Button>
              <Button loading={loading} leftIcon={<Upload size={18} />} onClick={() => handleImportPdf(tipoAtual)}>
                Importar arquivo
              </Button>
            </>
          }
        >
          <Pergunta titulo="De onde é o extrato?">
            <EscolherRecurso
              rotulo="De onde é o extrato"
              opcoes={IMPORT_STATEMENT_TYPES.map((t) => ({ value: t.recurso }))}
              valor={tipoAtual.recurso}
              onChange={(recurso) => setOrigem(IMPORT_STATEMENT_TYPES.find((t) => t.recurso === recurso).id)}
              nomes={{ DINHEIRO: 'Conta do banco' }}
            />
          </Pergunta>

          <div
            className={cn('importar-solte', arrastando && 'importar-solte--em-cima')}
            onDragOver={(e) => {
              e.preventDefault()
              setArrastando(true)
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => {
              e.preventDefault()
              setArrastando(false)
              if (!loading) processFile(e.dataTransfer.files?.[0], tipoAtual)
            }}
          >
            <Pulsinho humor={loading ? 'curioso' : 'feliz'} tamanho={84} />
            <strong>{loading ? 'Tô lendo o arquivo' : 'Solta o arquivo aqui'}</strong>
            <span role="status">
              {loading
                ? `${arquivo?.name ?? 'Extrato'}, já já eu mostro o que achei.`
                : `Pode ser ${formatImportFormats()}.`}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={IMPORT_STATEMENT_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileInput}
          />
        </CorpoDaJanela>
      ) : null}

      {step === 'mapping' ? (
        <ImportColumnMappingStep
          colunas={colunasDisponiveis}
          mapping={mapeamento}
          onChangeMapping={setMapeamento}
          loading={loading}
          onBack={reset}
          onSubmit={() => {
            const type = getImportStatementType(origem)
            if (!type || !arquivo) return
            analisar({ file: arquivo, type, mapping: mapeamento })
          }}
        />
      ) : null}

      {step === 'preview' ? (
        <ImportPreviewStep
          linhas={linhas}
          categorias={categorias}
          origem={origem}
          onChangeLinhas={setLinhas}
          onConfirm={() => handleConfirm()}
          onBack={() => setStep('pick')}
          loading={loading}
          resumo={resumo}
          onSaldoExtratoChange={(value) =>
            setResumo((prev) => ({ ...(prev ?? {}), saldoExtrato: value > 0 ? value : null }))
          }
        />
      ) : null}

      {step === 'manual' ? (
        <CorpoDaJanela
          rodape={
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setTipoManual(null)
                  setStep('pick')
                }}
                disabled={loading}
              >
                Voltar
              </Button>
              <Button
                loading={loading}
                disabled={!(Number(saldoManual) > 0)}
                onClick={() => handleConfirm({ saldoExtratoOverride: saldoManual })}
              >
                Confirmar saldo
              </Button>
            </>
          }
        >
          <InputMoney label="Quanto tem agora?" size="large" value={saldoManual} onChange={setSaldoManual} required />
          <p className="ds-dica">Eu acerto o saldo por aqui, sem inventar gasto nenhum.</p>
        </CorpoDaJanela>
      ) : null}
    </Modal>
  )
}
