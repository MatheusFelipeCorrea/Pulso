import { Desenho } from '../Desenho.jsx'

export const Placas = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="46" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="113" y="20" width="14" height="132" rx="6" fill="#FFFFFF" />
    <path d="M46 22H150L170 42L150 62H46a7 7 0 0 1 -7 -7V29a7 7 0 0 1 7 -7Z" fill="#FACC15" />
    <path d="M198 72H96L76 90L96 108H198a7 7 0 0 0 7 -7V79a7 7 0 0 0 -7 -7Z" fill="#EC4899" />
    <rect x="58" y="38" width="60" height="8" rx="4" fill="#92400E" />
    <rect x="112" y="86" width="64" height="8" rx="4" fill="#FFFFFF" />
    <path d="M40 150q10 -26 24 -2M172 150q12 -30 26 -2" fill="#10B981" />
    <path d="M202 20Q203.8 28.2 212 30Q203.8 31.8 202 40Q200.2 31.8 192 30Q200.2 28.2 202 20Z" fill="#FFFFFF" />
  </Desenho>
)
