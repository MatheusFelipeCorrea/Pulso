import { Desenho } from '../Desenho.jsx'

export const Sino = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="120" cy="152" rx="66" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M120 22C152 22 158 50 158 74C158 100 168 108 174 118H66C72 108 82 100 82 74C82 50 88 22 120 22Z" fill="#FACC15" />
    <circle cx="120" cy="20" r="8" fill="#FACC15" />
    <path d="M102 118a18 18 0 0 0 36 0Z" fill="#B45309" />
    <path d="M100 78Q99 48 118 42" fill="none" stroke="#FEF9C3" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50 52Q40 72 50 92M190 52Q200 72 190 92M34 40Q18 72 34 104M206 40Q222 72 206 104" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="60" y="118" width="120" height="10" rx="5" fill="#D97706" />
    <circle cx="166" cy="40" r="15" fill="#DC2626" />
    <path d="M166 33V42M166 48v.1" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </Desenho>
)
