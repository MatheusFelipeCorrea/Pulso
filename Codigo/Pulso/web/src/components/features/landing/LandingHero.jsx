import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Pause, Play } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'
import { Slider } from '@/design-system/components/inputs/Slider/Slider.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { horaDoVale, PONTOS_DO_VALE, Vale } from '@/components/illustrations/Vale.jsx'
import { MES_DE_EXEMPLO } from './landingData.js'

const { saldos, eventos } = MES_DE_EXEMPLO
const reais = (v) => formatCurrency(v, 'pt-BR', 'BRL', { sempreVisivel: true }).replace(',00', '')
const posicao = (dia) => ({ left: `${PONTOS_DO_VALE.x[dia - 1]}%`, top: `${PONTOS_DO_VALE.y[dia - 1]}%` })

export function LandingHero() {
  const [dia, setDia] = useState(5)
  const [tocando, setTocando] = useState(false)
  const relogio = useRef(null)

  const parar = () => {
    clearInterval(relogio.current)
    setTocando(false)
  }
  useEffect(() => () => clearInterval(relogio.current), [])

  const irPara = (novo) => {
    parar()
    setDia(novo)
  }

  const tocar = () => {
    if (tocando) return parar()
    let atual = dia >= 31 ? 1 : dia
    setDia(atual)
    setTocando(true)
    relogio.current = setInterval(() => {
      atual += 1
      if (atual > 31) return parar()
      return setDia(atual)
    }, 330)
    return undefined
  }

  const evento = eventos.findLast((e) => e.dia <= dia)
  const eHoje = evento.dia === dia
  const Icone = evento.icone

  return (
    <section
      className="home-heroi vale-ceu"
      data-hora={horaDoVale(dia)}
      style={{ '--andou': Math.max(0, Math.min(1, (dia - 3) / 25)) }}
    >
      <div className="publico-largura home-heroi__conteudo">
        <div>
          <h1 className="home-heroi__titulo">O pulso da sua vida financeira</h1>
          <p className="home-heroi__texto">Arrasta o mês ali embaixo e vê o dinheiro subir, descer e sobrar.</p>
          <div className="home-heroi__acoes">
            <Link to="/register" className="publico-botao">
              Criar conta de graça
            </Link>
            <button
              type="button"
              className="publico-botao publico-botao--claro"
              onClick={() =>
                document
                  .getElementById('funcionalidades')
                  ?.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
              }
            >
              <ArrowDown size={19} aria-hidden="true" />
              Ver por dentro
            </button>
          </div>
        </div>

        <div className="home-placar">
          <div className="home-placar__evento">
            <Tile cor={evento.cor} estilo="cheio" tamanho={52}>
              <Icone size={24} />
            </Tile>
            <span>
              <small>Dia {dia}</small>
              <strong>{eHoje ? evento.nome : `Depois de "${evento.nome.toLowerCase()}"`}</strong>
            </span>
            {eHoje && evento.valor ? (
              <b className={evento.valor > 0 ? 'home-placar__entrou' : undefined}>
                {evento.valor > 0 ? '+' : '−'} {reais(Math.abs(evento.valor))}
              </b>
            ) : null}
          </div>
          <p>
            Livre pra usar
            <strong>{reais(saldos[dia - 1])}</strong>
          </p>
          <button type="button" className="home-placar__tocar" onClick={tocar}>
            {tocando ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
            {tocando ? 'Parar' : dia >= 31 ? 'Ver de novo' : 'Ver o mês passar'}
          </button>
        </div>
      </div>

      <div className="home-mundo">
        <Vale dia={dia} />
        {eventos.map(({ dia: d, nome, icone: IconeEvento, cor }) => (
          <button
            key={d}
            type="button"
            className={cn('home-mundo__evento', Math.abs(d - dia) < 2 && 'home-mundo__evento--perto')}
            style={{ ...posicao(d), color: `var(--ds-mod-${cor}-solid)` }}
            aria-label={`Dia ${d}, ${nome}`}
            onClick={() => irPara(d)}
          >
            <IconeEvento size={21} aria-hidden="true" />
          </button>
        ))}
        <span className="home-mundo__pulsinho" style={posicao(dia)}>
          <Pulsinho humor="feliz" tamanho={92} />
        </span>
      </div>

      <div className="home-heroi__regua">
        <Slider
          hideHeader
          label="Dia do mês"
          min={1}
          max={31}
          value={dia}
          onChange={irPara}
          formatValue={(d) => `Dia ${d}, ${evento.nome}, livre ${reais(saldos[d - 1])}`}
        />
      </div>
    </section>
  )
}
