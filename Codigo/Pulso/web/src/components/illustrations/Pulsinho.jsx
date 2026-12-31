import { cn } from '@/design-system/utils/cn.js'
import './illustrations.css'

/** Braços e rosto de cada humor. O corpo é sempre o mesmo. */
const OLHOS_ABERTOS = (
  <>
    <circle cx="45" cy="45" r="8.5" fill="#fff" />
    <circle cx="75" cy="45" r="8.5" fill="#fff" />
    <circle cx="46.5" cy="46" r="4.6" fill="#1E0B45" />
    <circle cx="76.5" cy="46" r="4.6" fill="#1E0B45" />
    <circle cx="48" cy="44" r="1.6" fill="#fff" />
    <circle cx="78" cy="44" r="1.6" fill="#fff" />
  </>
)

const HUMORES = {
  feliz: {
    esquerdo: 'M17 58q-11 5-10 18',
    direito: 'M103 54q15-4 18-24',
    rosto: (
      <>
        {OLHOS_ABERTOS}
        <path d="M53 56q7 8 14 0" stroke="#fff" strokeWidth="4" />
      </>
    ),
  },
  curioso: {
    esquerdo: 'M18 58q-10 6-8 18',
    direito: 'M102 58q12 0 16-8',
    naMao: <circle cx="124" cy="38" r="11" stroke="#FBBF24" strokeWidth="5" fill="rgba(255,255,255,.35)" />,
    rosto: (
      <>
        {OLHOS_ABERTOS}
        <path d="M55 58h10" stroke="#fff" strokeWidth="4" />
      </>
    ),
  },
  preocupado: {
    esquerdo: 'M19 60q-8 6 6 14',
    direito: 'M101 60q8 6-6 14',
    rosto: (
      <>
        <circle cx="45" cy="46" r="9.5" fill="#fff" />
        <circle cx="75" cy="46" r="9.5" fill="#fff" />
        <circle cx="45" cy="48" r="3.6" fill="#1E0B45" />
        <circle cx="75" cy="48" r="3.6" fill="#1E0B45" />
        <path d="M35 33l12-4M85 33l-12-4" stroke="#2E1065" strokeWidth="4" />
        <path d="M53 62q7-7 14 0" stroke="#fff" strokeWidth="4" />
      </>
    ),
    fora: <path d="M100 22q6 8 0 11-6-3 0-11z" fill="#60A5FA" />,
  },
  dormindo: {
    esquerdo: 'M18 60q-8 8-5 18',
    direito: 'M102 60q8 8 5 18',
    rosto: (
      <>
        <path d="M37 45q8 7 16 0M67 45q8 7 16 0" stroke="#fff" strokeWidth="4.5" />
        <circle cx="60" cy="58" r="3.4" fill="#fff" />
      </>
    ),
    fora: <path d="M104 14h11l-11 12h11" stroke="#A78BFA" strokeWidth="4" />,
  },
  comemorando: {
    esquerdo: 'M17 50Q2 42 2 22',
    direito: 'M103 50q15-8 15-28',
    rosto: (
      <>
        <path d="M37 48q8-12 16 0M67 48q8-12 16 0" stroke="#fff" strokeWidth="5" />
        <path d="M51 54h18q-2 12-9 12t-9-12z" fill="#fff" />
      </>
    ),
  },
}

/**
 * Pulsinho, o mascote. Aparece para explicar, avisar ou comemorar.
 * @param {('feliz'|'curioso'|'preocupado'|'dormindo'|'comemorando')} [props.humor='feliz']
 * @param {number} [props.tamanho=96] - altura em px
 * @param {string} [props.titulo] - só quando o desenho diz algo que o texto ao lado não diz
 * @param {boolean} [props.parado=false] - sem animação, para quando aparece pequeno ou repetido
 */
export const Pulsinho = ({ humor = 'feliz', tamanho = 96, titulo, parado = false, className }) => {
  const nome = HUMORES[humor] ? humor : 'feliz'
  const { esquerdo, direito, naMao, rosto, fora } = HUMORES[nome]
  return (
    <svg
      viewBox="-6 0 144 132"
      width={tamanho}
      height={tamanho}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      className={cn('pulsinho', `pulsinho--${nome}`, parado && 'pulsinho--parado', className)}
      {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}
    >
      <path d="M47 98v24M73 98v24" stroke="#5B21B6" strokeWidth="9" />
      <path d="M44 124h8M70 124h8" stroke="#5B21B6" strokeWidth="9" />
      <path d={esquerdo} stroke="#5B21B6" strokeWidth="9" />
      <g className="pulsinho__braco">
        <path d={direito} stroke="#5B21B6" strokeWidth="9" />
        {naMao}
      </g>
      <g className="pulsinho__corpo">
        <path
          d="M60 112C50 102 12 82 12 46 12 26 27 13 42 13c9 0 15 5 18 11 3-6 9-11 18-11 15 0 30 13 30 33 0 36-38 56-48 66z"
          fill="#7C3AED"
        />
        <path d="M24 80h20l6-9 9 18 9-24 7 15h21" stroke="#fff" strokeWidth="5" />
        <ellipse cx="32" cy="57" rx="5" ry="3.4" fill="#F9A8D4" />
        <ellipse cx="88" cy="57" rx="5" ry="3.4" fill="#F9A8D4" />
        {rosto}
      </g>
      {fora}
    </svg>
  )
}
