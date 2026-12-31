import { Desenho } from '../Desenho.jsx'

export const Halteres = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="90" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="60" y="82" width="120" height="14" rx="7" fill="#FFFFFF" />
    <rect x="38" y="52" width="22" height="74" rx="9" fill="#7C3AED" />
    <rect x="58" y="62" width="18" height="54" rx="8" fill="#C4B5FD" />
    <rect x="180" y="52" width="22" height="74" rx="9" fill="#7C3AED" />
    <rect x="164" y="62" width="18" height="54" rx="8" fill="#C4B5FD" />
    <rect x="26" y="76" width="14" height="26" rx="6" fill="#FACC15" />
    <rect x="200" y="76" width="14" height="26" rx="6" fill="#FACC15" />
    <path d="M96 40q6 -14 18 -4q12 -14 20 0q4 12 -19 24q-22 -10 -19 -20Z" fill="#EC4899" />
    <path d="M206 25Q207.62 32.38 215 34Q207.62 35.62 206 43Q204.38 35.62 197 34Q204.38 32.38 206 25Z" fill="#FFFFFF" />
  </Desenho>
)
