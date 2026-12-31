import { Desenho } from '../Desenho.jsx'

export const Prancheta = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="120" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="66" y="18" width="108" height="130" rx="14" fill="#7C3AED" />
    <rect x="76" y="34" width="88" height="104" rx="8" fill="#FFFFFF" />
    <rect x="98" y="10" width="44" height="20" rx="8" fill="#FACC15" />
    <circle cx="120" cy="16" r="4" fill="#5B21B6" />
    <rect x="88" y="50" width="40" height="7" rx="3" fill="#C4B5FD" />
    <rect x="88" y="66" width="64" height="6" rx="3" fill="#D4D4D8" />
    <rect x="88" y="80" width="54" height="6" rx="3" fill="#D4D4D8" />
    <rect x="88" y="94" width="60" height="6" rx="3" fill="#D4D4D8" />
    <rect x="88" y="112" width="30" height="14" rx="6" fill="#10B981" />
    <g transform="translate(182 62) rotate(24)">
    <rect x="0" y="0" width="14" height="62" rx="5" fill="#F97316" />
    <path d="M0 60h14l-7 16Z" fill="#FDE68A" />
    <rect x="0" y="0" width="14" height="10" rx="5" fill="#EC4899" />
    </g>
    <path d="M46 31Q47.62 38.38 55 40Q47.62 41.62 46 49Q44.38 41.62 37 40Q44.38 38.38 46 31Z" fill="#FFFFFF" />
    <path d="M206 32Q207.44 38.56 214 40Q207.44 41.44 206 48Q204.56 41.44 198 40Q204.56 38.56 206 32Z" fill="#FACC15" />
  </Desenho>
)
