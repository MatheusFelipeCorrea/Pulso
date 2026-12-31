import { Desenho } from '../Desenho.jsx'

export const Televisao = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="82" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M92 26L120 46L152 16" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="36" y="44" width="168" height="96" rx="16" fill="#1E1B4B" />
    <rect x="48" y="56" width="144" height="72" rx="9" fill="#EC4899" />
    <path d="M106 72L140 92L106 112Z" fill="#FFFFFF" />
    <rect x="70" y="140" width="18" height="10" rx="3" fill="#1E1B4B" />
    <rect x="152" y="140" width="18" height="10" rx="3" fill="#1E1B4B" />
    <path d="M66 64Q67.44 70.56 74 72Q67.44 73.44 66 80Q64.56 73.44 58 72Q64.56 70.56 66 64Z" fill="#FACC15" />
    <path d="M172 102Q173.44 108.56 180 110Q173.44 111.44 172 118Q170.56 111.44 164 110Q170.56 108.56 172 102Z" fill="#FFFFFF" />
  </Desenho>
)
