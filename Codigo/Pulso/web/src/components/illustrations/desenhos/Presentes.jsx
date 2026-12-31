import { Desenho } from '../Desenho.jsx'

export const Presentes = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="124" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="40" y="70" width="74" height="66" rx="10" fill="#EC4899" />
    <rect x="40" y="60" width="74" height="18" rx="7" fill="#F472B6" />
    <rect x="71" y="60" width="12" height="76" rx="2" fill="#FACC15" />
    <rect x="126" y="50" width="76" height="86" rx="10" fill="#7C3AED" />
    <rect x="126" y="40" width="76" height="20" rx="7" fill="#C4B5FD" />
    <rect x="158" y="40" width="12" height="96" rx="2" fill="#FACC15" />
    <path d="M77 60q-22 -4 -16 -18q12 -4 16 18q4 -22 16 -18q6 14 -16 18M164 40q-24 -4 -17 -19q13 -4 17 19q4 -23 17 -19q7 15 -17 19" fill="#FACC15" />
    <rect x="104" y="86" width="32" height="32" rx="16" fill="#FFFFFF" />
    <path d="M120 94v16M112 102h16" fill="none" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M30 31Q31.62 38.38 39 40Q31.62 41.62 30 49Q28.38 41.62 21 40Q28.38 38.38 30 31Z" fill="#FFFFFF" />
    <path d="M216 15Q217.62 22.38 225 24Q217.62 25.62 216 33Q214.38 25.62 207 24Q214.38 22.38 216 15Z" fill="#FACC15" />
  </Desenho>
)
