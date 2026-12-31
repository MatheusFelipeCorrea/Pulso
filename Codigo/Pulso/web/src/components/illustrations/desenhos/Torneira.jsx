import { Desenho } from '../Desenho.jsx'

export const Torneira = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="128" cy="152" rx="66" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M46 44H96V34H88a5 5 0 0 1 0 -10H132a5 5 0 0 1 0 10H124V44H140a34 34 0 0 1 34 34V92H142V82a8 8 0 0 0 -8 -8H46Z" fill="#FFFFFF" />
    <rect x="34" y="36" width="16" height="46" rx="6" fill="#C4B5FD" />
    <rect x="138" y="88" width="40" height="12" rx="6" fill="#C4B5FD" />
    <path d="M158 104C170 120 174 128 158 134C142 128 146 120 158 104Z" fill="#2563EB" />
    <rect x="112" y="136" width="92" height="16" rx="8" fill="#2563EB" />
    <path d="M66 100C78 116 82 126 66 132C50 126 54 116 66 100Z" fill="#93C5FD" />
    <path d="M208 49Q209.62 56.38 217 58Q209.62 59.62 208 67Q206.38 59.62 199 58Q206.38 56.38 208 49Z" fill="#FFFFFF" />
  </Desenho>
)
