import { Desenho } from '../Desenho.jsx'

export const Bolo = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="86" ry="6" fill="#000000" fillOpacity=".16" />
    <rect x="52" y="86" width="136" height="56" rx="14" fill="#EC4899" />
    <path d="M52 100q11 18 23 0t23 0t23 0t23 0t23 0t21 0V96a12 12 0 0 0 -12 -12H64a12 12 0 0 0 -12 12Z" fill="#FFFFFF" />
    <rect x="40" y="140" width="160" height="10" rx="5" fill="#C4B5FD" />
    <rect x="84" y="52" width="9" height="34" rx="4" fill="#22D3EE" />
    <rect x="116" y="46" width="9" height="40" rx="4" fill="#FACC15" />
    <rect x="148" y="52" width="9" height="34" rx="4" fill="#10B981" />
    <path d="M88 34q9 10 0 16q-9 -6 0 -16M120 26q9 12 0 18q-9 -6 0 -18M152 34q9 10 0 16q-9 -6 0 -16" fill="#F97316" />
    <circle cx="74" cy="122" r="4" fill="#FACC15" />
    <circle cx="110" cy="126" r="4" fill="#22D3EE" />
    <circle cx="146" cy="122" r="4" fill="#FACC15" />
    <circle cx="172" cy="126" r="4" fill="#22D3EE" />
    <path d="M208 39Q209.62 46.38 217 48Q209.62 49.62 208 57Q206.38 49.62 199 48Q206.38 46.38 208 39Z" fill="#FFFFFF" />
    <path d="M34 52Q35.44 58.56 42 60Q35.44 61.44 34 68Q32.56 61.44 26 60Q32.56 58.56 34 52Z" fill="#FACC15" />
  </Desenho>
)
