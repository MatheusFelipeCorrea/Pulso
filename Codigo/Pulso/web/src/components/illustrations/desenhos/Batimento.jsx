import { Desenho } from '../Desenho.jsx'

export const Batimento = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="66" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M120 146C62 112 44 82 50 52C56 24 94 18 120 46C146 18 184 24 190 52C196 82 178 112 120 146Z" fill="#EC4899" />
    <path d="M34 86H88L100 62L118 112L134 74L142 86H206" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M70 50q8 -12 22 -10" fill="none" stroke="#FBCFE8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M204 20Q205.8 28.2 214 30Q205.8 31.8 204 40Q202.2 31.8 194 30Q202.2 28.2 204 20Z" fill="#FACC15" />
    <path d="M38 30Q39.44 36.56 46 38Q39.44 39.44 38 46Q36.56 39.44 30 38Q36.56 36.56 38 30Z" fill="#FFFFFF" />
  </Desenho>
)
