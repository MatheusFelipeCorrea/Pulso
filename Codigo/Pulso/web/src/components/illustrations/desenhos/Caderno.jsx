import { Desenho } from '../Desenho.jsx'

export const Caderno = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="78" ry="6" fill="#000000" fillOpacity=".16" />
    <g transform="translate(56 18) rotate(-4)">
    <rect x="0" y="0" width="112" height="128" rx="12" fill="#7C3AED" />
    <rect x="14" y="0" width="98" height="128" rx="10" fill="#FFFFFF" />
    <rect x="-6" y="14" width="20" height="7" rx="3.5" fill="#1E1B4B" />
    <rect x="-6" y="35" width="20" height="7" rx="3.5" fill="#1E1B4B" />
    <rect x="-6" y="56" width="20" height="7" rx="3.5" fill="#1E1B4B" />
    <rect x="-6" y="77" width="20" height="7" rx="3.5" fill="#1E1B4B" />
    <rect x="-6" y="98" width="20" height="7" rx="3.5" fill="#1E1B4B" />
    <rect x="32" y="22" width="60" height="7" rx="3.5" fill="#D4D4D8" />
    <rect x="32" y="40" width="44" height="7" rx="3.5" fill="#D4D4D8" />
    <rect x="32" y="58" width="54" height="7" rx="3.5" fill="#D4D4D8" />
    <path d="M44 88a10 10 0 0 1 18 -6a10 10 0 0 1 18 6q0 13 -18 24q-18 -11 -18 -24Z" fill="#EC4899" />
    </g>
    <g transform="translate(200 24) rotate(26)">
    <rect x="0" y="0" width="15" height="74" rx="3" fill="#FACC15" />
    <path d="M0 74H15L7.5 92Z" fill="#FFFFFF" />
    <path d="M5 86h5l-2.5 6Z" fill="#1E1B4B" />
    <rect x="0" y="0" width="15" height="13" rx="4" fill="#EC4899" />
    </g>
  </Desenho>
)
