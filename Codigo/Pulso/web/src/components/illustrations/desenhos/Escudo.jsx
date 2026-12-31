import { Desenho } from '../Desenho.jsx'

export const Escudo = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="64" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M120 6L190 28V78C190 116 158 140 120 154C82 140 50 116 50 78V28Z" fill="#C4B5FD" />
    <path d="M120 20L178 38V78C178 108 152 128 120 140C88 128 62 108 62 78V38Z" fill="#7C3AED" />
    <rect x="90" y="72" width="60" height="46" rx="10" fill="#FACC15" />
    <path d="M102 72V58a18 18 0 0 1 36 0V72" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="120" cy="91" r="7" fill="#92400E" />
    <path d="M120 94v11" fill="none" stroke="#92400E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M204 25Q205.62 32.38 213 34Q205.62 35.62 204 43Q202.38 35.62 195 34Q202.38 32.38 204 25Z" fill="#FFFFFF" />
    <path d="M38 104Q39.44 110.56 46 112Q39.44 113.44 38 120Q36.56 113.44 30 112Q36.56 110.56 38 104Z" fill="#FACC15" />
  </Desenho>
)
