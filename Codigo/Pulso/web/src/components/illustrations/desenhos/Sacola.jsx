import { Desenho } from '../Desenho.jsx'

export const Sacola = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="114" cy="152" rx="76" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M58 58H156L168 146a6 6 0 0 1 -6 6H52a6 6 0 0 1 -6 -6Z" fill="#EC4899" />
    <path d="M82 74V46a25 25 0 0 1 50 0V74" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="82" cy="76" r="5" fill="#FFFFFF" />
    <circle cx="132" cy="76" r="5" fill="#FFFFFF" />
    <path d="M88 106q19 17 38 0" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(154 38) rotate(12)">
    <path d="M0 14L14 0H54a7 7 0 0 1 7 7V35a7 7 0 0 1 -7 7H14L0 28Z" fill="#FACC15" />
    <circle cx="15" cy="21" r="5" fill="#A16207" />
    <rect x="27" y="12" width="24" height="6" rx="3" fill="#A16207" />
    <rect x="27" y="24" width="16" height="6" rx="3" fill="#A16207" />
    </g>
    <path d="M42 31Q43.62 38.38 51 40Q43.62 41.62 42 49Q40.38 41.62 33 40Q40.38 38.38 42 31Z" fill="#FACC15" />
  </Desenho>
)
