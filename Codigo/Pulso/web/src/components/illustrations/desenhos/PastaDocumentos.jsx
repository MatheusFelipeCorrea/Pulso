import { Desenho } from '../Desenho.jsx'

export const PastaDocumentos = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="90" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M34 58a9 9 0 0 1 9 -9H86l12 14H190a9 9 0 0 1 9 9V140a9 9 0 0 1 -9 9H43a9 9 0 0 1 -9 -9Z" fill="#FACC15" />
    <g transform="translate(60 24) rotate(-6)">
    <rect x="0" y="0" width="50" height="62" rx="7" fill="#FFFFFF" />
    <rect x="9" y="34" width="32" height="16" rx="4" fill="#DC2626" />
    <rect x="9" y="12" width="24" height="6" rx="3" fill="#D4D4D8" />
    </g>
    <g transform="translate(116 18) rotate(5)">
    <rect x="0" y="0" width="50" height="62" rx="7" fill="#FFFFFF" />
    <rect x="9" y="34" width="32" height="16" rx="4" fill="#10B981" />
    <rect x="9" y="12" width="24" height="6" rx="3" fill="#D4D4D8" />
    </g>
    <path d="M26 82H208L196 142a9 9 0 0 1 -9 8H45a9 9 0 0 1 -9 -8Z" fill="#FDE047" />
    <path d="M117 98v26M105 114l12 12l12 -12" fill="none" stroke="#92400E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
