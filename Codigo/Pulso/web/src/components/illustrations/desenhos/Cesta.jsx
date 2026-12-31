import { Desenho } from '../Desenho.jsx'

export const Cesta = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="118" cy="152" rx="92" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M66 78C58 40 84 30 96 44C104 20 130 24 128 50V80Z" fill="#10B981" />
    <path d="M80 50q8 10 6 26M110 40q-4 18 0 36" fill="none" stroke="#A7F3D0" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M140 82L166 24a8 8 0 0 1 15 6L164 82Z" fill="#FDBA74" />
    <path d="M152 58l12 5M158 44l12 5" fill="none" stroke="#F97316" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="132" cy="66" r="17" fill="#DC2626" />
    <path d="M132 50q2 -9 10 -9" fill="none" stroke="#166534" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M36 78H200L186 142a10 10 0 0 1 -10 8H60a10 10 0 0 1 -10 -8Z" fill="#7C3AED" />
    <rect x="30" y="70" width="176" height="16" rx="8" fill="#C4B5FD" />
    <path d="M74 98l5 38M102 98l2 38M134 98l-2 38M162 98l-5 38" fill="none" stroke="#C4B5FD" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
