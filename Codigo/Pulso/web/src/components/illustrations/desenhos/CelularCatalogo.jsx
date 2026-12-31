import { Desenho } from '../Desenho.jsx'

export const CelularCatalogo = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="126" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="74" y="10" width="92" height="134" rx="16" fill="#1E1B4B" />
    <rect x="82" y="22" width="76" height="110" rx="8" fill="#FFFFFF" />
    <rect x="88" y="28" width="30" height="34" rx="7" fill="#FBCFE8" />
    <rect x="122" y="28" width="30" height="34" rx="7" fill="#FDBA74" />
    <rect x="88" y="68" width="30" height="34" rx="7" fill="#93C5FD" />
    <rect x="122" y="68" width="30" height="34" rx="7" fill="#A7F3D0" />
    <circle cx="103" cy="44" r="8" fill="#EC4899" />
    <circle cx="137" cy="44" r="8" fill="#F97316" />
    <circle cx="103" cy="84" r="8" fill="#2563EB" />
    <circle cx="137" cy="84" r="8" fill="#10B981" />
    <rect x="88" y="110" width="64" height="14" rx="7" fill="#7C3AED" />
    <path d="M52 36Q53.8 44.2 62 46Q53.8 47.8 52 56Q50.2 47.8 42 46Q50.2 44.2 52 36Z" fill="#FACC15" />
    <path d="M192 27Q193.62 34.38 201 36Q193.62 37.62 192 45Q190.38 37.62 183 36Q190.38 34.38 192 27Z" fill="#FFFFFF" />
    <path d="M186 82q10 -14 20 -4q12 -10 18 4q2 12 -18 24q-22 -10 -20 -24Z" fill="#EC4899" />
  </Desenho>
)
