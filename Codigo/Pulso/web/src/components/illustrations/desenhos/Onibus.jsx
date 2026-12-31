import { Desenho } from '../Desenho.jsx'

export const Onibus = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="116" cy="152" rx="100" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="24" y="34" width="172" height="88" rx="17" fill="#2563EB" />
    <rect x="24" y="84" width="172" height="12" rx="0" fill="#FACC15" />
    <rect x="38" y="48" width="38" height="28" rx="6" fill="#FFFFFF" />
    <rect x="82" y="48" width="38" height="28" rx="6" fill="#FFFFFF" />
    <rect x="126" y="48" width="26" height="28" rx="6" fill="#FFFFFF" />
    <rect x="158" y="48" width="28" height="64" rx="6" fill="#93C5FD" />
    <circle cx="66" cy="124" r="18" fill="#1E1B4B" />
    <circle cx="66" cy="124" r="8" fill="#D4D4D8" />
    <circle cx="152" cy="124" r="18" fill="#1E1B4B" />
    <circle cx="152" cy="124" r="8" fill="#D4D4D8" />
    <circle cx="57" cy="64" r="8" fill="#F2B48C" />
    <path d="M49 76a8 9 0 0 1 16 0Z" fill="#EC4899" />
    <circle cx="101" cy="64" r="8" fill="#8D5A3B" />
    <path d="M93 76a8 9 0 0 1 16 0Z" fill="#10B981" />
    <rect x="214" y="40" width="6" height="110" rx="3" fill="#FFFFFF" />
    <circle cx="217" cy="34" r="16" fill="#EC4899" />
    <path d="M210 34h14" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="52" y="24" width="60" height="12" rx="6" fill="#93C5FD" />
  </Desenho>
)
