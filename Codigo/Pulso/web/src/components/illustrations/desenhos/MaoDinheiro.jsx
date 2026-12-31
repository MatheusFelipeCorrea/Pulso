import { Desenho } from '../Desenho.jsx'

export const MaoDinheiro = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="84" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M30 118h38l28 -14q10 -4 14 4t-8 13l-14 7h36l40 -24q13 -5 15 5q0 7 -7 12l-44 32q-6 4 -14 4H30Z" fill="#F2B48C" />
    <rect x="18" y="108" width="24" height="50" rx="6" fill="#10B981" />
    <g transform="translate(76 40) rotate(-9)">
    <rect x="0" y="0" width="92" height="48" rx="8" fill="#A7F3D0" />
    <rect x="6" y="6" width="80" height="36" rx="5" fill="#10B981" />
    <circle cx="46" cy="24" r="12" fill="#A7F3D0" />
    <path d="M46 17v14" fill="none" stroke="#065F46" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <circle cx="176" cy="54" r="15" fill="#D97706" />
    <circle cx="174.5" cy="52.5" r="13.5" fill="#FACC15" />
    <path d="M174.5 45.0V60.0M178.7 48.9q-4.2 -3.9000000000000004 -7.5 0t3.3 4.8t3.0 5.1000000000000005q-4.5 3.0 -7.5 -0.8999999999999999" fill="none" stroke="#92400E" strokeWidth="1.9500000000000002" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M58 33Q59.62 40.38 67 42Q59.62 43.62 58 51Q56.38 43.62 49 42Q56.38 40.38 58 33Z" fill="#FACC15" />
  </Desenho>
)
