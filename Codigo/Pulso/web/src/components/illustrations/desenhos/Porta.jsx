import { Desenho } from '../Desenho.jsx'

export const Porta = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="72" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="74" y="8" width="92" height="142" rx="8" fill="#1E1B4B" />
    <rect x="82" y="16" width="76" height="134" rx="4" fill="#FACC15" />
    <path d="M82 16L132 30V150H82Z" fill="#F97316" />
    <circle cx="123" cy="92" r="5" fill="#FFFFFF" />
    <path d="M176 86H222M206 70L224 86L206 102" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M96 40L118 46V72L96 68Z" fill="#FDBA74" />
    <path d="M96 82L118 85V112L96 112Z" fill="#FDBA74" />
  </Desenho>
)
