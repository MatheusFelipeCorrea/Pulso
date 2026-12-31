import { Desenho } from '../Desenho.jsx'

export const Roteador = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="78" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M66 60A76 76 0 0 1 174 60M84 80A50 50 0 0 1 156 80M101 98A27 27 0 0 1 139 98" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="48" y="112" width="144" height="36" rx="13" fill="#7C3AED" />
    <circle cx="72" cy="130" r="5.5" fill="#6EE7B7" />
    <circle cx="90" cy="130" r="5.5" fill="#FACC15" />
    <rect x="132" y="126" width="42" height="8" rx="4" fill="#C4B5FD" />
    <rect x="58" y="82" width="7" height="34" rx="3.5" fill="#C4B5FD" />
    <rect x="175" y="82" width="7" height="34" rx="3.5" fill="#C4B5FD" />
    <path d="M196 29Q197.62 36.38 205 38Q197.62 39.62 196 47Q194.38 39.62 187 38Q194.38 36.38 196 29Z" fill="#FACC15" />
    <path d="M44 32Q45.44 38.56 52 40Q45.44 41.44 44 48Q42.56 41.44 36 40Q42.56 38.56 44 32Z" fill="#FFFFFF" />
  </Desenho>
)
