import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileSpreadsheet, Gift, LockKeyhole, SunMoon } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'
import { APP_DOWNLOADS, AUDIENCE, BENEFITS, FEATURE_GROUPS, FEATURES, VALES_DE_EXEMPLO } from './landingData.js'

// números de exemplo: não seguem o "ocultar valores" de quem já usou o Pulso aqui
const exemplo = (v) => formatCurrency(v, 'pt-BR', 'BRL', { sempreVisivel: true })

const solido = (cor) => `var(--ds-mod-${cor}-solid)`

export function LandingVales() {
  const [modo, setModo] = useState('separado')
  const separado = modo === 'separado'
  const total = separado ? VALES_DE_EXEMPLO[0].valor : VALES_DE_EXEMPLO.reduce((s, v) => s + v.valor, 0)
  return (
    <section className="home-parte">
      <div className="publico-largura">
        <div className="home-parte__topo">
          <div>
            <h2>Vale não é dinheiro. O Pulso sabe disso.</h2>
            <p>Se tudo vira um número só, parece que dá pra pagar o aluguel com o Vale-Refeição. E não dá.</p>
          </div>
          <SegmentedControl
            aria-label="Como somar"
            value={modo}
            onChange={setModo}
            options={[
              { value: 'somado', label: 'Tudo somado' },
              { value: 'separado', label: 'No Pulso' },
            ]}
          />
        </div>
        <p className="home-vales__total" aria-live="polite">
          {separado ? 'De verdade, você tem' : 'Parece que você tem'}
          <strong>{exemplo(total)}</strong>
        </p>
        <div className={cn('home-vales', !separado && 'home-vales--somado')}>
          {VALES_DE_EXEMPLO.map(({ recurso, valor, texto }) => {
            const { label, icon: Icone, cor } = getResourceConfig(recurso)
            return (
              <div key={recurso} style={{ '--cor': solido(cor), '--peso': recurso === 'DINHEIRO' ? 2 : 1.15 }}>
                <span>
                  <Tile estilo="claro" tamanho={42}>
                    <Icone size={21} />
                  </Tile>
                  <b>{label}</b>
                </span>
                <span>
                  <strong>{exemplo(valor)}</strong>
                  {texto}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function TelaDeExemplo({ tela, cor }) {
  const itens = tela.barras ?? tela.linhas
  return (
    <div className="home-tela" style={{ '--cor': solido(cor) }}>
      <div className="home-tela__topo">
        {tela.cena ? <Cena id={tela.cena} /> : null}
        <span>{tela.rotulo}</span>
        <strong>{tela.numero}</strong>
      </div>
      <ul>
        {itens.map(({ icone: Icone, cor: corItem, nome, apoio, valor, entrou, parte }) => (
          <li key={nome}>
            <Tile cor={corItem}>
              <Icone size={19} />
            </Tile>
            <span className="home-tela__texto">
              <b>{nome}</b>
              <small>{apoio}</small>
              {parte ? (
                <i>
                  <i style={{ width: `${parte}%`, background: solido(corItem) }} />
                </i>
              ) : null}
            </span>
            {valor ? <b className={entrou ? 'home-tela__entrou' : undefined}>{valor}</b> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LandingFeatures() {
  const [aberta, setAberta] = useState(FEATURES[0].title)
  const atual = FEATURES.find((f) => f.title === aberta)
  const doGrupo = FEATURES.filter((f) => f.grupo === atual.grupo)

  const aoTeclar = (e) => {
    const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!passo) return
    e.preventDefault()
    const i = doGrupo.findIndex((f) => f.title === aberta)
    const alvo = doGrupo[(i + passo + doGrupo.length) % doGrupo.length].title
    setAberta(alvo)
    e.currentTarget.querySelector(`[data-tela="${alvo}"]`)?.focus()
  }

  return (
    <section id="funcionalidades" className="home-parte home-parte--clara">
      <div className="publico-largura">
        <h2>Mexe aí, é assim por dentro</h2>
        <p>São telas do Pulso com dados de mentira. Pode clicar à vontade.</p>
        <div className="home-dentro">
          <div className="home-dentro__menu">
            <div className="home-dentro__grupos" role="group" aria-label="Assunto">
              {FEATURE_GROUPS.map(({ id, nome, icone: Icone, cor }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={atual.grupo === id}
                  style={{ '--cor': solido(cor) }}
                  onClick={() => setAberta(FEATURES.find((f) => f.grupo === id).title)}
                >
                  <Icone size={22} aria-hidden="true" />
                  {nome}
                </button>
              ))}
            </div>
            <div className="home-dentro__telas" role="tablist" aria-label="Telas" onKeyDown={aoTeclar}>
              {doGrupo.map(({ title, icon: Icone, cor }) => (
                <button
                  key={title}
                  type="button"
                  role="tab"
                  data-tela={title}
                  aria-selected={title === aberta}
                  aria-controls="home-tela-aberta"
                  tabIndex={title === aberta ? 0 : -1}
                  style={{ '--cor': solido(cor) }}
                  onClick={() => setAberta(title)}
                >
                  <Tile cor={cor} estilo={title === aberta ? 'claro' : 'suave'} tamanho={36}>
                    <Icone size={19} />
                  </Tile>
                  {title}
                </button>
              ))}
            </div>
          </div>
          <div
            id="home-tela-aberta"
            role="tabpanel"
            aria-label={atual.title}
            className="home-dentro__palco"
            style={{ '--cor': `var(--ds-mod-${atual.cor}-deep)` }}
          >
            <div>
              <h3>{atual.chamada}</h3>
              <p>{atual.description}</p>
            </div>
            <TelaDeExemplo key={atual.title} tela={atual.tela} cor={atual.cor} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingAudience() {
  return (
    <section id="para-quem" className="home-parte">
      <div className="publico-largura">
        <h2>Cada um ganha dinheiro de um jeito</h2>
        <p>O Pulso se ajeita ao seu.</p>
        <div className="home-quem">
          {AUDIENCE.map(({ title, cena, cor, description }) => (
            <article key={title} style={{ '--cor': solido(cor) }}>
              <Cena id={cena} />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const ICONES = { cadeado: LockKeyhole, presente: Gift, extrato: FileSpreadsheet, tema: SunMoon }

export function LandingBenefits() {
  return (
    <section id="diferenciais" className="home-parte home-parte--clara">
      <div className="publico-largura">
        <h2>Seu dinheiro é assunto seu</h2>
        <p>O que muda usando o Pulso, sem letra miúda.</p>
        <ul className="home-porque">
          {BENEFITS.map(({ title, description, icone }) => {
            const Icone = ICONES[icone]
            return (
              <li key={title}>
                <Tile tamanho={50}>
                  <Icone size={24} />
                </Tile>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function LandingMobile({ downloads = APP_DOWNLOADS }) {
  // PULSO-TASK-220 (PRD-05): só exibe botão quando há APK publicado; sem IPA (D-012).
  const temApp = downloads.length > 0
  return (
    <section id="app" className="home-parte">
      <div className="publico-largura home-app">
        <div>
          <h2>Leva o Pulso no bolso</h2>
          <p>
            {temApp
              ? 'Sem loja no meio do caminho. Baixa direto daqui e entra com a mesma conta.'
              : 'O app Android está a caminho e vai ficar aqui pra baixar. Enquanto isso, o site funciona inteiro no navegador do celular.'}
          </p>
          {temApp ? (
            <>
              {downloads.map(({ id, label, hint, href, filename }) => (
                <a key={id} href={href} download={filename} className="publico-botao">
                  <Download size={20} aria-hidden="true" />
                  Baixar para {label}
                  <small>{hint}</small>
                </a>
              ))}
              <p className="home-app__nota">O Android pergunta se você confia nessa fonte. É só permitir.</p>
            </>
          ) : (
            <Link to="/register" className="publico-botao publico-botao--claro">
              Usar pelo navegador
            </Link>
          )}
        </div>
        <div className="home-app__aparelho" aria-hidden="true">
          <div>
            <TelaDeExemplo tela={FEATURES[0].tela} cor="roxo" />
            <TelaDeExemplo tela={FEATURES[4].tela} cor="azul" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingCta() {
  return (
    <section className="home-final">
      <div className="publico-largura">
        <Pulsinho humor="comemorando" tamanho={128} />
        <h2>Bora ter pulso firme?</h2>
        <p>Leva uns 30 segundos. Sem cartão, sem complicação.</p>
        <Link to="/register" className="publico-botao publico-botao--claro">
          Criar conta
        </Link>
      </div>
    </section>
  )
}
