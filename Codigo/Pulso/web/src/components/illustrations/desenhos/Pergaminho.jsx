import { Desenho } from '../Desenho.jsx'

export const Pergaminho = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="78" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M66 24H168a14 14 0 0 1 14 14V132a16 16 0 0 1 -16 16H74V40Z" fill="#FFFFFF" />
    <path d="M66 24a13 13 0 0 1 13 13V48H52V38a14 14 0 0 1 14 -14Z" fill="#C4B5FD" />
    <path d="M56 148a16 16 0 0 1 0 -26H150a13 13 0 0 0 4 26Z" fill="#C4B5FD" />
    <path d="M96 52V108" fill="none" stroke="#D4D4D8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="96" cy="54" r="7" fill="#7C3AED" />
    <circle cx="96" cy="80" r="7" fill="#10B981" />
    <circle cx="96" cy="106" r="7" fill="#F97316" />
    <rect x="110" y="50" width="46" height="7" rx="3.5" fill="#D4D4D8" />
    <rect x="110" y="76" width="34" height="7" rx="3.5" fill="#D4D4D8" />
    <rect x="110" y="102" width="42" height="7" rx="3.5" fill="#D4D4D8" />
    <circle cx="190" cy="50" r="25" fill="#FACC15" />
    <path d="M190 36V51L201 57" fill="none" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
