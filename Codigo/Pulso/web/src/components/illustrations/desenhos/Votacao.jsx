import { Desenho } from '../Desenho.jsx'

export const Votacao = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="82" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="54" y="78" width="132" height="72" rx="11" fill="#7C3AED" />
    <rect x="46" y="68" width="148" height="17" rx="7" fill="#C4B5FD" />
    <rect x="88" y="73" width="64" height="6" rx="3" fill="#1E1B4B" />
    <g transform="translate(92 8) rotate(-6)">
    <rect x="0" y="0" width="58" height="64" rx="6" fill="#FFFFFF" />
    <path d="M15 30l10 11l20 -23" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <rect x="88" y="85" width="64" height="10" rx="0" fill="#7C3AED" />
    <circle cx="120" cy="118" r="14" fill="#FACC15" />
    <path d="M114 118l5 5l8 -10" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M198 33Q199.62 40.38 207 42Q199.62 43.62 198 51Q196.38 43.62 189 42Q196.38 40.38 198 33Z" fill="#FACC15" />
  </Desenho>
)
