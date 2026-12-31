import { Desenho } from '../Desenho.jsx'

export const Baloes = (props) => (
  <Desenho viewBox="0 0 240 160" {...props}>
    <ellipse cx="110" cy="152" rx="60" ry="6" fill="#000000" fillOpacity=".16" />
    <path d="M118 76Q110 104 122 146" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M118 10C146 10 158 32 152 50C146 68 130 76 118 78C106 76 90 68 84 50C78 32 90 10 118 10Z" fill="#EC4899" />
    <path d="M112 78h12l-6 -7Z" fill="#BE185D" />
    <path d="M98 34q4 -14 17 -14" fill="none" stroke="#FBCFE8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M176 40C196 40 204 54 200 66C196 78 186 84 176 86C166 84 156 78 152 66C148 54 156 40 176 40Z" fill="#FACC15" />
    <path d="M176 86Q172 110 178 146" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M60 60C78 60 85 73 82 84C78 95 69 100 60 102C51 100 42 95 38 84C35 73 42 60 60 60Z" fill="#22D3EE" />
    <path d="M60 102Q64 122 58 146" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M206 18Q207.44 24.56 214 26Q207.44 27.44 206 34Q204.56 27.44 198 26Q204.56 24.56 206 18Z" fill="#FFFFFF" />
    <path d="M40 27Q41.26 32.74 47 34Q41.26 35.26 40 41Q38.74 35.26 33 34Q38.74 32.74 40 27Z" fill="#FACC15" />
  </Desenho>
)
