import { Desenho } from '../Desenho.jsx'

export const Colunas = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="96" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M22 50L120 8L218 50Z" fill="#7C3AED" />
    <rect x="30" y="48" width="180" height="10" rx="5" fill="#C4B5FD" />
    <rect x="48" y="104" width="26" height="44" rx="7" fill="#10B981" />
    <rect x="82" y="88" width="26" height="60" rx="7" fill="#2563EB" />
    <rect x="116" y="74" width="26" height="74" rx="7" fill="#F97316" />
    <rect x="150" y="96" width="26" height="52" rx="7" fill="#EC4899" />
    <path d="M40 66H200" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 8" />
    <circle cx="120" cy="31" r="8" fill="#FACC15" />
    <path d="M129 60l-5 6h10Z" fill="#FACC15" />
  </Desenho>
)
