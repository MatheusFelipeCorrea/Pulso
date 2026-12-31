import { useCallback, useEffect, useRef, useState } from 'react'
import { format, startOfWeek } from 'date-fns'
import { Navigate, useNavigate } from 'react-router-dom'
import { Bus, HandCoins } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setUser } from '@/store/slices/authSlice.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { VtHistorico } from '@/components/features/transport/VtHistorico.jsx'
import { VtPassagens } from '@/components/features/transport/VtPassagens.jsx'
import { VtRecarga } from '@/components/features/transport/VtRecarga.jsx'
import { VtSaleModal } from '@/components/features/transport/VtSaleModal.jsx'
import { VtSemana } from '@/components/features/transport/VtSemana.jsx'
import { VtUsageModal } from '@/components/features/transport/VtUsageModal.jsx'
import { Onibus } from '@/components/illustrations/desenhos/Onibus.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import * as transportService from '@/services/transportService.js'
import { periodoAtual } from '@/utils/transactionRecurrence.js'
import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { canUseVtFeatures, isVtDisabledByUser, needsVtOptIn } from '@/utils/transportUtils.js'

const LIMITE = 50

export default function TransportVoucherPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const modoUso = user?.modoUso ?? 'CLT'
  const vtHabilitado = user?.vtHabilitado
  const canUse = canUseVtFeatures(modoUso, vtHabilitado)
  const showOptIn = needsVtOptIn(modoUso, vtHabilitado)
  const showDisabled = isVtDisabledByUser(modoUso, vtHabilitado)
  const isPessoaFisica = modoUso === 'PESSOA_FISICA'

  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [periodo, setPeriodo] = useState(() => periodoAtual())
  const periodoRef = useRef(periodo)
  const [aba, setAba] = useState('usos')
  const [usosDaSemana, setUsosDaSemana] = useState([])
  const [dados, setDados] = useState({ saldo: null, usos: null, vendas: null })
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const [buscandoMais, setBuscandoMais] = useState(false)
  const { saldo, usos, vendas } = dados

  const [modalVenda, setModalVenda] = useState(false)
  const [modalUso, setModalUso] = useState(false)
  const [diaDoUso, setDiaDoUso] = useState(null)
  const [submittingVenda, setSubmittingVenda] = useState(false)
  const [submittingUso, setSubmittingUso] = useState(false)
  const [vendaError, setVendaError] = useState('')
  const [usoError, setUsoError] = useState('')
  const [savingPreferencia, setSavingPreferencia] = useState(false)

  const carregar = useCallback(
    async (signal) => {
      setLoading(true)
      try {
        const [novoSaldo, novosUsos, novasVendas] = await Promise.all([
          transportService.obterSaldo(periodo, { signal }),
          transportService.listarUsos(periodo, 1, LIMITE, { signal }),
          transportService.listarVendas(periodo, 1, LIMITE, { signal }),
        ])
        if (signal?.aborted) return
        setDados({ saldo: novoSaldo, usos: novosUsos, vendas: novasVendas })
        setFalhou(false)
      } catch (err) {
        if (signal?.aborted) return
        setFalhou(true)
        toastRef.current.error(err.response?.data?.message ?? 'Não consegui abrir seu vale')
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [periodo]
  )

  useEffect(() => {
    if (!canUse) return undefined
    const ctrl = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados do mês escolhido
    carregar(ctrl.signal)
    return () => ctrl.abort()
  }, [canUse, carregar])

  const mudarPeriodo = (novo) => {
    if (novo === periodo) return
    periodoRef.current = novo
    setDados({ saldo: null, usos: null, vendas: null })
    setPeriodo(novo)
  }

  // semana que começou no mês passado: sem esses usos os dias parecem vazios e a pessoa anota de novo
  useEffect(() => {
    const mesDaSegunda = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM')
    if (!canUse || periodo !== periodoAtual() || mesDaSegunda === periodo) return undefined
    const ctrl = new AbortController()
    transportService
      .listarUsos(mesDaSegunda, 1, LIMITE, { signal: ctrl.signal })
      .then((r) => setUsosDaSemana(r.usos ?? []))
      .catch(() => {})
    return () => ctrl.abort()
  }, [canUse, periodo, usos])

  const buscarMais = async () => {
    const buscar = aba === 'usos' ? transportService.listarUsos : transportService.listarVendas
    setBuscandoMais(true)
    try {
      const pedido = periodo
      const mais = await buscar(periodo, dados[aba].paginacao.paginaAtual + 1, LIMITE)
      // trocou de mês enquanto buscava: essas linhas não são mais daqui
      if (periodoRef.current !== pedido) return
      setDados((d) => (d[aba] ? { ...d, [aba]: { ...mais, [aba]: [...d[aba][aba], ...mais[aba]] } } : d))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui buscar mais')
    } finally {
      setBuscandoMais(false)
    }
  }

  const abrirUso = (dia = null) => {
    setDiaDoUso(dia)
    setModalUso(true)
  }

  const salvarPreferencia = async (habilitado) => {
    if (savingPreferencia) return
    setSavingPreferencia(true)
    try {
      const res = await transportService.atualizarVtHabilitado(habilitado)
      dispatch(setUser({ ...user, vtHabilitado: res.vtHabilitado }))
      if (habilitado) {
        toast.success('Vale-transporte ligado')
      } else {
        toast.success('Vale-transporte desligado')
        navigate(DEFAULT_AUTHENTICATED_ROUTE, { replace: true })
      }
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar preferência')
    } finally {
      setSavingPreferencia(false)
    }
  }

  const handleRegistrarVenda = async (payload) => {
    setSubmittingVenda(true)
    setVendaError('')
    try {
      const res = await transportService.registrarVenda(payload)
      setModalVenda(false)
      toast.success('Venda anotada')
      if (res.warning) {
        toast.warning(res.warning)
      }
      await carregar()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Erro ao registrar venda'
      setVendaError(msg)
    } finally {
      setSubmittingVenda(false)
    }
  }

  const handleRegistrarUso = async (payload) => {
    setSubmittingUso(true)
    setUsoError('')
    try {
      await transportService.registrarUso(payload)
      setModalUso(false)
      toast.success('Uso anotado')
      await carregar()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Erro ao registrar uso'
      setUsoError(msg)
    } finally {
      setSubmittingUso(false)
    }
  }

  if (isPessoaFisica) {
    return <Navigate to={DEFAULT_AUTHENTICATED_ROUTE} replace />
  }

  if (showOptIn || showDisabled) {
    return (
      <Tela titulo="Vale-Transporte">
        <EmptyState
          title={showOptIn ? 'Você recebe vale-transporte?' : 'O vale-transporte tá desligado'}
          description={
            showOptIn
              ? 'Se sua empresa ou contrato paga, eu conto as passagens. Se não, isso some do menu.'
              : 'Você contou que não recebe. Se mudou, é só ligar de novo.'
          }
          desenho={<Onibus />}
          action={{ label: showOptIn ? 'Sim, recebo' : 'Ligar de novo', onClick: () => salvarPreferencia(true) }}
          secondaryAction={showOptIn ? { label: 'Não recebo', onClick: () => salvarPreferencia(false) } : undefined}
        />
      </Tela>
    )
  }

  const mesAtual = periodo === periodoAtual()

  return (
    <Tela
      titulo="Vale-Transporte"
      acoes={
        <>
          <Button
            variant="outline"
            leftIcon={<HandCoins size={18} />}
            disabled={!saldo}
            onClick={() => setModalVenda(true)}
          >
            Vendi passagem
          </Button>
          <Button leftIcon={<Bus size={18} />} onClick={() => abrirUso()}>
            Usei passagem
          </Button>
        </>
      }
    >
      {falhou && !saldo ? (
        <ErrorState
          title="Não consegui abrir seu vale"
          message="Tá tudo guardado, foi só a busca que falhou."
          onRetry={() => carregar()}
          loading={loading}
        />
      ) : (
        <>
          <VtPassagens saldo={saldo} periodo={periodo} onChangePeriodo={mudarPeriodo} loading={loading} />

          <div className="duas duas--larga vt-corpo">
            <div className="vt-coluna">
              {mesAtual ? <VtSemana usos={[...(usos?.usos ?? []), ...usosDaSemana]} onUsar={abrirUso} /> : null}
              <VtHistorico
                aba={aba}
                onAba={setAba}
                usos={usos}
                vendas={vendas}
                loading={loading}
                falhou={falhou}
                onRetry={() => carregar()}
                onUsar={() => abrirUso()}
                onVender={() => setModalVenda(true)}
                onMais={buscarMais}
                buscandoMais={buscandoMais}
              />
            </div>
            <VtRecarga saldo={saldo} periodo={periodo} />
          </div>
        </>
      )}

      <VtSaleModal
        open={modalVenda}
        saldo={saldo}
        onClose={() => {
          setModalVenda(false)
          setVendaError('')
        }}
        onSubmit={handleRegistrarVenda}
        submitting={submittingVenda}
        error={vendaError}
      />

      <VtUsageModal
        open={modalUso}
        dia={diaDoUso}
        saldo={saldo}
        valorPadrao={saldo?.valorPadraoPassagem ?? user?.valorPadraoPassagem}
        onClose={() => {
          setModalUso(false)
          setUsoError('')
        }}
        onSubmit={handleRegistrarUso}
        submitting={submittingUso}
        error={usoError}
      />
    </Tela>
  )
}
