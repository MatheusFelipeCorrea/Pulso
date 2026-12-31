import { Desenho } from '../Desenho.jsx'

export const PresenteDinheiro = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="86" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M62 88H178V140a10 10 0 0 1 -10 10H72a10 10 0 0 1 -10 -10Z" fill="#7C3AED" />
    <rect x="110" y="88" width="20" height="62" rx="0" fill="#FACC15" />
    <g transform="translate(48 60) rotate(-14 66 11)">
    <rect x="0" y="0" width="132" height="22" rx="6" fill="#C4B5FD" />
    <rect x="56" y="0" width="20" height="22" rx="0" fill="#FACC15" />
    </g>
    <path d="M96 52C72 40 84 16 104 36C108 12 134 14 124 40Z" fill="#FACC15" />
    <g transform="translate(140 14) rotate(18)">
    <rect x="0" y="0" width="62" height="32" rx="6" fill="#A7F3D0" />
    <circle cx="31" cy="16" r="9" fill="#10B981" />
    </g>
    <g transform="translate(20 24) rotate(-22)">
    <rect x="0" y="0" width="54" height="28" rx="6" fill="#A7F3D0" />
    <circle cx="27" cy="14" r="8" fill="#10B981" />
    </g>
    <circle cx="150" cy="60" r="12" fill="#D97706" />
    <circle cx="148.5" cy="58.5" r="10.5" fill="#FACC15" />
    <path d="M148.5 52.5V64.5M151.86 55.62q-3.3600000000000003 -3.12 -6.0 0t2.64 3.84t2.4000000000000004 4.08q-3.5999999999999996 2.4000000000000004 -6.0 -0.72" fill="none" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M196 63Q197.62 70.38 205 72Q197.62 73.62 196 81Q194.38 73.62 187 72Q194.38 70.38 196 63Z" fill="#FFFFFF" />
    <path d="M34 65Q35.26 70.74 41 72Q35.26 73.26 34 79Q32.74 73.26 27 72Q32.74 70.74 34 65Z" fill="#FACC15" />
  </Desenho>
)
