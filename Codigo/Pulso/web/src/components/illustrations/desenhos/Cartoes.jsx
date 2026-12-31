import { Desenho } from '../Desenho.jsx'

export const Cartoes = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="86" ry="6" fill="#000000" fillOpacity=".16" />
    <g transform="translate(48 52) rotate(-13) scale(1.12)">
    <rect x="0" y="0" width="104" height="66" rx="11" fill="#EC4899" />
    <rect x="0" y="14" width="104" height="11" rx="0" fill="#1E1B4B" fillOpacity=".55" />
    <rect x="11" y="36" width="20" height="15" rx="4" fill="#FACC15" />
    <rect x="66" y="45" width="27" height="6" rx="3" fill="#FFFFFF" fillOpacity=".8" />
    </g>
    <g transform="translate(82 56) rotate(7) scale(1.18)">
    <rect x="0" y="0" width="104" height="66" rx="11" fill="#7C3AED" />
    <rect x="0" y="14" width="104" height="11" rx="0" fill="#1E1B4B" fillOpacity=".55" />
    <rect x="11" y="36" width="20" height="15" rx="4" fill="#FACC15" />
    <rect x="66" y="45" width="27" height="6" rx="3" fill="#FFFFFF" fillOpacity=".8" />
    </g>
    <path d="M176 40q8 8 0 18M188 30q15 18 0 38" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M52 22Q53.8 30.2 62 32Q53.8 33.8 52 42Q50.2 33.8 42 32Q50.2 30.2 52 22Z" fill="#FACC15" />
    <circle cx="54" cy="132" r="16" fill="#D97706" />
    <circle cx="52.5" cy="130.5" r="14.5" fill="#FACC15" />
    <path d="M52.5 122.5V138.5M56.980000000000004 126.66q-4.48 -4.16 -8.0 0t3.52 5.12t3.2 5.44q-4.8 3.2 -8.0 -0.96" fill="none" stroke="#92400E" strokeWidth="2.08" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
