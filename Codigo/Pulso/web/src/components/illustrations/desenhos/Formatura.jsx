import { Desenho } from '../Desenho.jsx'

export const Formatura = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="118" cy="152" rx="80" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M120 24L218 62L120 100L22 62Z" fill="#7C3AED" />
    <path d="M64 82V116C88 138 152 138 176 116V82L120 104Z" fill="#5B21B6" />
    <path d="M120 62L196 78V122" fill="none" stroke="#FACC15" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="196" cy="126" r="9" fill="#FACC15" />
    <path d="M190 130l-5 20h22l-5 -20Z" fill="#FACC15" />
    <g transform="translate(44 132)">
    <rect x="0" y="0" width="92" height="18" rx="5" fill="#FFFFFF" />
    <rect x="0" y="6" width="92" height="5" rx="0" fill="#C4B5FD" />
    </g>
    <path d="M52 23Q53.62 30.38 61 32Q53.62 33.62 52 41Q50.38 33.62 43 32Q50.38 30.38 52 23Z" fill="#FFFFFF" />
  </Desenho>
)
