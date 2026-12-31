import { Desenho } from '../Desenho.jsx'

export const Barraca = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="118" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="44" y="78" width="152" height="62" rx="8" fill="#FDBA74" />
    <rect x="44" y="78" width="152" height="14" rx="6" fill="#F97316" />
    <rect x="52" y="40" width="8" height="46" rx="3" fill="#5B21B6" />
    <rect x="180" y="40" width="8" height="46" rx="3" fill="#5B21B6" />
    <path d="M34 24h172l8 30a14 14 0 0 1 -30 0a14 14 0 0 1 -31 0a14 14 0 0 1 -33 0a14 14 0 0 1 -33 0a14 14 0 0 1 -31 0a14 14 0 0 1 -30 0Z" fill="#EC4899" />
    <path d="M62 24h26l-1 30a14 14 0 0 1 -31 0ZM118 24h28l7 30a14 14 0 0 1 -33 0Z" fill="#FFFFFF" />
    <path d="M176 24h30l8 30a14 14 0 0 1 -30 0Z" fill="#FFFFFF" />
    <circle cx="78" cy="72" r="10" fill="#FACC15" />
    <circle cx="98" cy="68" r="12" fill="#EC4899" />
    <circle cx="120" cy="72" r="10" fill="#10B981" />
    <circle cx="142" cy="68" r="12" fill="#F97316" />
    <circle cx="163" cy="72" r="10" fill="#7C3AED" />
    <circle cx="120" cy="114" r="14" fill="#D97706" />
    <circle cx="118.5" cy="112.5" r="12.5" fill="#FACC15" />
    <path d="M118.5 105.5V119.5M122.42 109.14q-3.9200000000000004 -3.64 -7.0 0t3.08 4.48t2.8000000000000003 4.760000000000001q-4.2 2.8000000000000003 -7.0 -0.84" fill="none" stroke="#92400E" strokeWidth="1.82" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M222 12Q223.44 18.56 230 20Q223.44 21.44 222 28Q220.56 21.44 214 20Q220.56 18.56 222 12Z" fill="#FACC15" />
    <path d="M20 62Q21.44 68.56 28 70Q21.44 71.44 20 78Q18.56 71.44 12 70Q18.56 68.56 20 62Z" fill="#FFFFFF" />
  </Desenho>
)
