import { useEffect, useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { RefreshCw } from 'lucide-react'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Mundo } from '@/components/illustrations/desenhos/Mundo.jsx'
import { Traco } from '@/components/tela/Graficos.jsx'
import * as moedaService from '@/services/moedaService.js'
import { converter, emReais, formatarCotacao, posicaoNoPeriodo } from '@/utils/cambio.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { buildCurrencySelectOptions } from './CurrencyFlag.jsx'

const PERIODOS = [7, 30, 90].map((d) => ({ value: d, label: `${d} dias` }))

const conselho = (posicao) => {
  if (posicao <= 33) return { titulo: 'Tá barato pra trocar', texto: 'Perto do menor preço do período.' }
  if (posicao >= 67) return { titulo: 'Tá caro pra trocar', texto: 'Perto do maior preço do período. Se der, espera.' }
  return { titulo: 'Preço no meio do caminho', texto: 'Nem barato nem caro. Trocar um pouco por mês ajuda.' }
}

function useHistorico(codigo, dias) {
  const [estado, setEstado] = useState({})
  const chave = `${codigo}-${dias}`
  useEffect(() => {
    let vale = true
    moedaService
      .obterHistorico({ codigo, dias })
      .then((dados) => vale && setEstado({ chave, dados }))
      .catch(() => vale && setEstado({ chave, falhou: true }))
    return () => {
      vale = false
    }
  }, [codigo, dias, chave])
  return estado.chave === chave ? estado : { carregando: true }
}

/** Trocar dinheiro e ver se o preço está bom. */
export function TripCambio({ catalog = [], favoritas = [], estrangeira = 'USD', onEstrangeira }) {
  const [valor, setValor] = useState(1000)
  const [origem, setOrigem] = useState('BRL')
  const [invertido, setInvertido] = useState(false)
  const [buscadas, setBuscadas] = useState([])
  const [falha, setErro] = useState('')
  const [dias, setDias] = useState(30)
  // tocar numa moeda da lista pode igualar os dois lados, e trocar euro por euro não diz nada
  if (origem === estrangeira && origem !== 'BRL') setOrigem('BRL')
  const historico = useHistorico(estrangeira, dias)

  const [de, para] = invertido ? [estrangeira, origem] : [origem, estrangeira]
  const cotacoes = useMemo(
    () => Object.fromEntries([...favoritas, ...buscadas].filter((c) => c?.code).map((c) => [c.code, c])),
    [favoritas, buscadas]
  )
  const faltam = [origem, estrangeira].filter((c) => !emReais(c, cotacoes)).join(',')

  // o erro é de uma cotação que faltava; com todas na mão ele não vale mais
  const erro = faltam ? falha : ''

  useEffect(() => {
    if (!faltam) return undefined
    let vale = true
    moedaService
      .listarCotacoes(faltam.split(','))
      .then((r) => {
        if (!vale) return
        setErro('')
        if (r.cotacoes?.length) setBuscadas((b) => [...b, ...r.cotacoes])
      })
      .catch(() => vale && setErro('Não consegui a cotação agora. Tenta daqui a pouco.'))
    return () => {
      vale = false
    }
  }, [faltam])

  const opcoes = useMemo(() => buildCurrencySelectOptions(catalog), [catalog])
  const estrangeiras = opcoes.filter((o) => o.value !== 'BRL')
  const recebe = converter(valor, de, para, cotacoes)
  const simbolo = (c) => catalog.find((m) => m.code === c)?.symbol ?? c
  const nome = catalog.find((m) => m.code === estrangeira)?.name ?? estrangeira
  const { resumo, pontos = [] } = historico.dados ?? {}
  const posicao = posicaoNoPeriodo(resumo)
  const dica = posicao === null ? null : conselho(posicao)

  const campoMoeda = (codigo, rotulo) => {
    const eEstrangeira = codigo === estrangeira
    return (
      <Select
        aria-label={rotulo}
        value={codigo}
        onChange={(c) => (eEstrangeira ? onEstrangeira?.(c) : setOrigem(c))}
        options={eEstrangeira ? estrangeiras : opcoes.filter((o) => o.value !== estrangeira)}
      />
    )
  }

  return (
    <section className="cambio" aria-labelledby="cambio-titulo">
      <header>
        <Mundo />
        <div>
          <h2 id="cambio-titulo">Casa de câmbio</h2>
          <p>Vê quanto dá em outra moeda e se é uma boa hora pra trocar.</p>
        </div>
      </header>

      <div className="cambio__troca">
        <div className="cambio__nota cambio__nota--sai">
          <span>Você troca</span>
          {campoMoeda(de, 'Moeda que você tem')}
          <InputMoney
            aria-label="Quanto você troca"
            size="large"
            prefix={simbolo(de)}
            value={valor}
            onChange={setValor}
          />
        </div>
        <Tooltip content="Inverter" bare>
          <button
            type="button"
            className="cambio__inverter"
            aria-label="Inverter moedas"
            onClick={() => setInvertido((i) => !i)}
          >
            <RefreshCw size={20} aria-hidden="true" />
          </button>
        </Tooltip>
        <div className="cambio__nota cambio__nota--entra">
          <span>Você recebe</span>
          {campoMoeda(para, 'Moeda que você quer')}
          <strong aria-live="polite">
            {recebe === null
              ? erro
                ? 'Sem cotação'
                : 'Calculando'
              : `${simbolo(para)} ${recebe.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </strong>
        </div>
      </div>
      {erro ? (
        <p role="alert" className="cambio__erro">
          {erro}
        </p>
      ) : null}

      <div className="cambio__preco">
        <div className="cambio__grafico">
          <div className="cambio__cabeca">
            <p>
              1 {nome.toLowerCase()} custa
              <strong>{formatarCotacao(resumo?.atual ?? cotacoes[estrangeira]?.bid)}</strong>
            </p>
            <SegmentedControl aria-label="Período do histórico" options={PERIODOS} value={dias} onChange={setDias} />
          </div>
          {historico.carregando ? (
            <Skeleton variant="card" height={170} />
          ) : pontos.length > 1 ? (
            <Traco
              rotulo={`Preço de ${nome} em ${dias} dias`}
              cor="var(--ds-aviso-bg)"
              altura={170}
              pontos={pontos.map((p) => ({
                id: p.date,
                valor: Number(p.bid),
                fala: `${format(parseISO(p.date), "d 'de' MMMM", { locale: ptBR })}: ${formatarCotacao(p.bid)}`,
              }))}
            />
          ) : (
            <p className="vazio-curto">Não consegui o histórico dessa moeda agora.</p>
          )}
        </div>
        {dica ? (
          <div className="cambio__dica">
            <h3>{dica.titulo}</h3>
            <p>
              {dica.texto}
              {Number(resumo.variacao)
                ? ` ${Number(resumo.variacao) > 0 ? 'Subiu' : 'Caiu'} ${formatPercent(Math.abs(Number(resumo.variacao)), 2)} em ${dias} dias.`
                : ''}
            </p>
            <div className="cambio__regua" aria-hidden="true">
              <i style={{ left: `${posicao}%` }} />
            </div>
            <dl>
              <div>
                <dt>Mais barato</dt>
                <dd>{formatarCotacao(resumo.minima)}</dd>
              </div>
              <div>
                <dt>Mais caro</dt>
                <dd>{formatarCotacao(resumo.maxima)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>
    </section>
  )
}
