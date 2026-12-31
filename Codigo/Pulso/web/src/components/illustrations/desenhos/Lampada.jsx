import { Desenho } from '../Desenho.jsx'

export const Lampada = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="52" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M120 12C150 12 170 34 170 62C170 84 154 92 150 110H90C86 92 70 84 70 62C70 34 90 12 120 12Z" fill="#FACC15" />
    <path d="M88 44q8 -18 26 -20" fill="none" stroke="#FEF9C3" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M106 108V76L96 64M134 108V76L144 64M106 76h28" fill="none" stroke="#B45309" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="92" y="112" width="56" height="10" rx="5" fill="#FFFFFF" />
    <rect x="96" y="125" width="48" height="10" rx="5" fill="#C4B5FD" />
    <path d="M104 138h32a16 14 0 0 1 -32 0Z" fill="#FFFFFF" />
    <path d="M46 26L56 34M30 66H44M194 26L184 34M210 66H196" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
