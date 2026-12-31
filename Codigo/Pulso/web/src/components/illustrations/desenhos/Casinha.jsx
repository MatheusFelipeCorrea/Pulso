import { Desenho } from '../Desenho.jsx'

export const Casinha = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="90" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="62" y="70" width="116" height="80" rx="8" fill="#FFFFFF" />
    <path d="M42 78L120 14L198 78Z" fill="#EC4899" />
    <rect x="150" y="22" width="18" height="34" rx="3" fill="#EC4899" />
    <rect x="106" y="102" width="30" height="48" rx="6" fill="#7C3AED" />
    <circle cx="130" cy="127" r="2.5" fill="#FACC15" />
    <rect x="74" y="88" width="24" height="24" rx="5" fill="#FACC15" />
    <rect x="144" y="88" width="24" height="24" rx="5" fill="#FACC15" />
    <path d="M86 88v24M74 100h24M156 88v24M144 100h24" fill="none" stroke="#D97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24 150q12 -34 30 0ZM186 150q12 -30 28 0Z" fill="#10B981" />
    <path d="M170 14q8 -10 18 -4q10 -8 18 2" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
