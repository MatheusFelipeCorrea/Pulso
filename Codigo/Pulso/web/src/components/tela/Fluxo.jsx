import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'

const LINHA = 58
const NO_DESENHO = 5

/** Faixas que saem das pessoas e se juntam no meio, com a grossura do valor. */
function Faixas({ pessoas, altura, total, lado }) {
  const util = Math.min(altura * 0.7, 120)
  const inicio = (altura - util) / 2
  const topo = (altura - pessoas.length * LINHA) / 2
  return (
    <svg viewBox={`0 0 100 ${altura}`} preserveAspectRatio="none" aria-hidden="true" data-lado={lado}>
      {pessoas.map((p, i) => {
        const antes = pessoas.slice(0, i).reduce((s, x) => s + (x.valor / total) * util, 0)
        const g = Math.max(3, (p.valor / total) * util)
        const y = topo + i * LINHA + LINHA / 2
        const m = inicio + antes
        const a = Math.max(3, g * 0.55) / 2
        return (
          <path
            key={p.nome}
            d={`M0 ${y - a}C50 ${y - a} 50 ${m} 100 ${m}V${m + g}C50 ${m + g} 50 ${y + a} 0 ${y + a}Z`}
          />
        )
      })}
    </svg>
  )
}

/** Junta quem passa do limite do desenho em "mais N". */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function encurtar(pessoas) {
  if (pessoas.length <= NO_DESENHO) return pessoas
  const resto = pessoas.slice(NO_DESENHO - 1)
  return [
    ...pessoas.slice(0, NO_DESENHO - 1),
    { nome: `Mais ${resto.length} pessoas`, valor: resto.reduce((s, p) => s + p.valor, 0), junto: true },
  ]
}

function Lista({ titulo, pessoas, vazio }) {
  return (
    <div className="fluxo__lista">
      <h2>{titulo}</h2>
      {pessoas.length ? (
        <ul>
          {pessoas.map((p) => (
            <li key={p.nome} style={{ height: LINHA }}>
              {p.junto ? null : <Avatar name={p.nome} size="sm" fallback="color" />}
              <span>
                {p.nome}
                <strong>{formatCurrency(p.valor)}</strong>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>{vazio}</p>
      )}
    </div>
  )
}

/** Quem deve para quem: de um lado o que vem para você, do outro o que sai. */
export function Fluxo({ vem = [], sai = [] }) {
  const daqui = encurtar(vem)
  const pra = encurtar(sai)
  if (!daqui.length && !pra.length) return null
  const altura = Math.max(daqui.length, pra.length, 1) * LINHA
  const total = Math.max(
    vem.reduce((s, p) => s + p.valor, 0),
    sai.reduce((s, p) => s + p.valor, 0)
  )
  return (
    <div className="fluxo">
      <Lista titulo="Vem pra você" pessoas={daqui} vazio="Ninguém te deve." />
      <div className="fluxo__meio" style={{ height: altura }}>
        <Faixas pessoas={daqui} altura={altura} total={total} lado="vem" />
        <b aria-hidden="true">Você</b>
        <Faixas pessoas={pra} altura={altura} total={total} lado="sai" />
      </div>
      <Lista titulo="Sai de você" pessoas={pra} vazio="Você não deve pra ninguém." />
    </div>
  )
}
