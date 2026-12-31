import { Desenho } from '../Desenho.jsx'

export const Trofeu = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="60" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M78 22H162V60C162 92 144 104 120 104S78 92 78 60Z" fill="#FACC15" />
    <path d="M78 34H52C52 66 62 78 84 78M162 34H188C188 66 178 78 156 78" fill="none" stroke="#FACC15" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="112" y="102" width="16" height="24" rx="0" fill="#D97706" />
    <rect x="84" y="124" width="72" height="14" rx="6" fill="#7C3AED" />
    <rect x="76" y="136" width="88" height="14" rx="6" fill="#5B21B6" />
    <path d="M120 38l7 14l15 2l-11 11l3 15l-14 -7l-14 7l3 -15l-11 -11l15 -2Z" fill="#FFFFFF" />
    <path d="M92 34V60" fill="none" stroke="#FEF9C3" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M46 14Q47.8 22.2 56 24Q47.8 25.8 46 34Q44.2 25.8 36 24Q44.2 22.2 46 14Z" fill="#FFFFFF" />
    <path d="M200 91Q201.62 98.38 209 100Q201.62 101.62 200 109Q198.38 101.62 191 100Q198.38 98.38 200 91Z" fill="#FFFFFF" />
    <path d="M198 15Q199.26 20.74 205 22Q199.26 23.26 198 29Q196.74 23.26 191 22Q196.74 20.74 198 15Z" fill="#FACC15" />
  </Desenho>
)
