import { Desenho } from '../Desenho.jsx'

export const Fotos = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="122" ry="6" fill="#000000" fillOpacity=".16" />
    <g transform="translate(28 30) rotate(-8)">
    <rect x="0" y="0" width="92" height="104" rx="8" fill="#FFFFFF" />
    <rect x="8" y="8" width="76" height="68" rx="5" fill="#93C5FD" />
    <path d="M8 60q38 -18 76 0v16H8Z" fill="#A3E635" />
    <path d="M46 62V48" fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="46" cy="44" r="6" fill="#EC4899" />
    </g>
    <g transform="translate(118 18) rotate(7)">
    <rect x="0" y="0" width="92" height="104" rx="8" fill="#FFFFFF" />
    <rect x="8" y="8" width="76" height="68" rx="5" fill="#FDBA74" />
    <path d="M8 60q38 -18 76 0v16H8Z" fill="#84CC16" />
    <path d="M46 62V24" fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M46 46q-16 -2 -18 -14q16 0 18 14M46 38q14 -2 18 -14q-16 0 -18 14" fill="#10B981" />
    <circle cx="46" cy="22" r="9" fill="#FACC15" />
    <circle cx="46" cy="22" r="4" fill="#F97316" />
    </g>
    <path d="M122 5Q123.62 12.38 131 14Q123.62 15.62 122 23Q120.38 15.62 113 14Q120.38 12.38 122 5Z" fill="#FACC15" />
    <path d="M224 52Q225.44 58.56 232 60Q225.44 61.44 224 68Q222.56 61.44 216 60Q222.56 58.56 224 52Z" fill="#FFFFFF" />
  </Desenho>
)
