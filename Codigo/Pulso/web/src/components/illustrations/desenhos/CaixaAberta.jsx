import { Desenho } from '../Desenho.jsx'

export const CaixaAberta = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="118" cy="152" rx="90" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M112 72C96 52 110 34 126 48L170 8L180 18L140 62C154 78 132 96 112 72Z" fill="#F97316" />
    <circle cx="124" cy="62" r="7" fill="#1E1B4B" />
    <path d="M130 56L176 12" fill="none" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="74" cy="62" r="22" fill="#22D3EE" />
    <path d="M54 56q20 12 40 4M66 42q-4 24 8 42" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M44 84H192L182 146a8 8 0 0 1 -8 7H62a8 8 0 0 1 -8 -7Z" fill="#D97706" />
    <path d="M44 84L26 66H80L96 84ZM192 84L212 68H158L142 84Z" fill="#FACC15" />
    <rect x="94" y="106" width="48" height="20" rx="5" fill="#FFFFFF" />
    <path d="M104 116h28" fill="none" stroke="#D97706" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
