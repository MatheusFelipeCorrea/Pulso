import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { LandingFooter } from '@/components/features/landing/LandingFooter.jsx'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'

/** Termos e privacidade: índice do lado, resumo em cima de cada parte e o texto completo embaixo. */
export function LegalDocumentLayout({ meta, sections }) {
  const [soResumo, setSoResumo] = useState(false)
  const [lendo, setLendo] = useState(sections[0].id)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const observador = new IntersectionObserver(
      (vistas) => vistas.forEach((v) => v.isIntersecting && setLendo(v.target.id)),
      { rootMargin: '-15% 0px -75% 0px' }
    )
    sections.forEach(({ id }) => observador.observe(document.getElementById(id)))
    return () => observador.disconnect()
  }, [sections])

  const irPara = (e, id) => {
    e.preventDefault()
    const parte = document.getElementById(id)
    parte.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
    parte.focus({ preventScroll: true })
  }

  return (
    <div className="publico lei">
      <div className="lei__topo dark">
        <PublicHeader />
        <div className="publico-largura lei__titulo">
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.intro}</p>
            <small>Atualizado em {meta.updatedAt}</small>
          </div>
          <nav className="lei__abas" aria-label="Documentos">
            <NavLink to="/termos">Termos de uso</NavLink>
            <NavLink to="/privacidade">Privacidade</NavLink>
          </nav>
        </div>
      </div>

      <div className="publico-largura lei__corpo">
        <nav className="lei__indice" aria-label="Nesta página">
          <ul>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={lendo === id ? 'true' : undefined} onClick={(e) => irPara(e, id)}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="lei__partes">
          <div className="lei__resumo">
            <Toggle
              checked={soResumo}
              onChange={setSoResumo}
              label="Só o resumo"
              description="Esconde o texto completo. O que vale mesmo é o completo."
            />
          </div>
          {sections.map(({ id, title, resumo, content }) => (
            <section key={id} id={id} className="ds-card" tabIndex={-1}>
              <h2>{title}</h2>
              <strong>{resumo}</strong>
              {soResumo ? null : <p>{content}</p>}
            </section>
          ))}
          <div className="ds-card lei__fim">
            <span>Tudo certo por aqui?</span>
            {meta.relatedLink ? (
              <Link to={meta.relatedLink.href} className="publico-botao publico-botao--suave">
                {meta.relatedLink.label}
              </Link>
            ) : null}
            <Link to="/register" className="publico-botao">
              Criar conta
            </Link>
          </div>
        </main>
      </div>
      <LandingFooter />
    </div>
  )
}
