import { Desenho } from '../Desenho.jsx'

export const Mala = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="114" cy="152" rx="80" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M92 46V22H140V46" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="54" y="44" width="124" height="102" rx="18" fill="#2563EB" />
    <rect x="54" y="72" width="124" height="9" rx="0" fill="#93C5FD" />
    <rect x="54" y="112" width="124" height="9" rx="0" fill="#93C5FD" />
    <circle cx="150" cy="98" r="15" fill="#FACC15" />
    <path d="M143 98h14M150 91v14" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(164 78) rotate(11)">
    <rect x="0" y="0" width="50" height="64" rx="7" fill="#EC4899" />
    <circle cx="25" cy="26" r="13" fill="#FBCFE8" />
    <rect x="13" y="47" width="24" height="6" rx="3" fill="#FBCFE8" />
    </g>
    <path d="M24 40l34 -14l-10 26l-8 -9Z" fill="#FFFFFF" />
    <path d="M14 58Q28 60 38 46" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 7" />
  </Desenho>
)
