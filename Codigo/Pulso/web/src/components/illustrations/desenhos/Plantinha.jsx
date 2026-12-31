import { Desenho } from '../Desenho.jsx'

export const Plantinha = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="126" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M40 128q80 -34 160 0v14H40Z" fill="#92400E" />
    <path d="M120 118C120 96 118 84 122 66" fill="none" stroke="#10B981" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M121 84C100 84 86 70 84 50C106 50 120 62 121 84Z" fill="#10B981" />
    <path d="M122 74C126 50 142 38 164 38C164 60 146 74 122 74Z" fill="#34D399" />
    <path d="M104 122a16 9 0 1 0 32 0a16 9 0 1 0 -32 0Z" fill="#78350F" />
    <circle cx="196" cy="34" r="15" fill="#FACC15" />
    <path d="M196 10v6M196 52v6M172 34h6M214 34h6M179 17l4 4M209 47l4 4M213 17l-4 4" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M54 40c-6 9 -9 13 -9 18a9 9 0 0 0 18 0c0 -5 -3 -9 -9 -18Z" fill="#22D3EE" />
    <path d="M72 74c-4 6 -6 9 -6 12a6 6 0 0 0 12 0c0 -3 -2 -6 -6 -12Z" fill="#22D3EE" />
  </Desenho>
)
