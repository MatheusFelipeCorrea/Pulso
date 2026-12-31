import { Desenho } from '../Desenho.jsx'

export const Batedeira = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="124" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="58" y="128" width="124" height="14" rx="7" fill="#5B21B6" />
    <rect x="62" y="48" width="24" height="86" rx="12" fill="#7C3AED" />
    <path d="M62 60a24 24 0 0 1 24 -24h76a22 22 0 0 1 0 44H86Z" fill="#7C3AED" />
    <rect x="150" y="46" width="16" height="24" rx="8" fill="#C4B5FD" />
    <circle cx="96" cy="58" r="7" fill="#FACC15" />
    <rect x="134" y="78" width="8" height="20" rx="3" fill="#A1A1AA" />
    <path d="M126 94q12 30 24 0Z" fill="none" stroke="#71717A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M98 92h82a41 36 0 0 1 -82 0Z" fill="#93C5FD" />
    <path d="M104 100h70q-6 14 -20 12t-22 2t-28 -14Z" fill="#FBCFE8" />
    <path d="M202 28Q203.8 36.2 212 38Q203.8 39.8 202 48Q200.2 39.8 192 38Q200.2 36.2 202 28Z" fill="#FACC15" />
    <path d="M38 62Q39.44 68.56 46 70Q39.44 71.44 38 78Q36.56 71.44 30 70Q36.56 68.56 38 62Z" fill="#FFFFFF" />
    <circle cx="196" cy="72" r="4" fill="#EC4899" />
    <circle cx="206" cy="84" r="3" fill="#FACC15" />
  </Desenho>
)
