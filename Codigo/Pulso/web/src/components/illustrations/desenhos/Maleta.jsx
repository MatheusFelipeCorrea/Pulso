import { Desenho } from '../Desenho.jsx'

export const Maleta = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="114" cy="152" rx="96" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M88 58V40a8 8 0 0 1 8 -8H136a8 8 0 0 1 8 8V58" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="44" y="56" width="144" height="90" rx="14" fill="#F97316" />
    <path d="M44 88C80 108 152 108 188 88V70a14 14 0 0 0 -14 -14H58a14 14 0 0 0 -14 14Z" fill="#FDBA74" />
    <rect x="104" y="92" width="24" height="18" rx="5" fill="#FFFFFF" />
    <path d="M204 146q-22 -34 -4 -62q12 30 8 62M208 146q-2 -34 20 -46q0 28 -16 46" fill="#10B981" />
    <path d="M192 126H226L220 152H198Z" fill="#FFFFFF" />
    <path d="M34 32Q35.8 40.2 44 42Q35.8 43.8 34 52Q32.2 43.8 24 42Q32.2 40.2 34 32Z" fill="#FACC15" />
  </Desenho>
)
