import { Link } from 'react-router-dom'
import { PulsoBrand } from '@/components/features/auth/PulsoBrand.jsx'
import { FOOTER_LINKS } from './landingData.js'

const COLUNAS = [
  { titulo: 'Conhecer', links: FOOTER_LINKS.navegacao },
  { titulo: 'Confiança', links: FOOTER_LINKS.recursos },
  { titulo: 'Conta', links: FOOTER_LINKS.conta },
]

export function LandingFooter() {
  return (
    <footer className="publico-pe dark">
      <div className="publico-largura publico-pe__colunas">
        <div>
          <PulsoBrand to="/" showTagline={false} />
          <p>Seu monitoramento financeiro, em um só lugar.</p>
        </div>
        {COLUNAS.map(({ titulo, links }) => (
          <nav key={titulo} aria-label={titulo}>
            <h2>{titulo}</h2>
            <ul>
              {links.map(({ label, href, to }) => (
                <li key={label}>{to ? <Link to={to}>{label}</Link> : <Link to={`/${href}`}>{label}</Link>}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="publico-largura publico-pe__fim">
        <p>Feito com 💜 por Matheus Felipe</p>
        <p>© {new Date().getFullYear()} Pulso. Todos os direitos reservados.</p>
      </div>
    </footer>
  )
}
