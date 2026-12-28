import { Navigate, NavLink, useParams } from 'react-router-dom'
import { GRUPOS_DO_MENU, SECOES } from '@/components/features/settings/secoes.js'

/** Configurações (PULSO-EPIC-021): menu por assunto à esquerda, um assunto por vez à direita. */
export default function SettingsPage() {
  const { secao } = useParams()
  const atual = SECOES.find((item) => item.id === (secao ?? SECOES[0].id))

  if (!atual) return <Navigate to="/settings" replace />

  const { Conteudo, icone: Icone } = atual

  return (
    <div className="profile-page">
      <header className="profile-page__header">
        <h1>Configurações</h1>
        <p>Deixe o Pulso do seu jeito</p>
      </header>
      <div className="cfg-layout">
        <nav className="cfg-nav" aria-label="Seções de configurações">
          {GRUPOS_DO_MENU.map((grupo) => (
            <div key={grupo} className="cfg-nav__group">
              <p className="cfg-nav__label">{grupo}</p>
              {SECOES.filter((item) => item.grupo === grupo).map(({ id, titulo, resumo, icone: ItemIcone, cor }) => (
                <NavLink
                  key={id}
                  to={`/settings/${id}`}
                  className="cfg-nav__item"
                  aria-current={id === atual.id ? 'page' : undefined}
                  style={{ '--cfg-cor': cor }}
                >
                  <span className="cfg-nav__icon" aria-hidden="true">
                    <ItemIcone size={18} />
                  </span>
                  <span className="cfg-nav__text">
                    <strong>{titulo}</strong>
                    <small>{resumo}</small>
                  </span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <section className="cfg-panel" style={{ '--cfg-cor': atual.cor }} aria-labelledby="cfg-titulo">
          <header className="cfg-hero">
            <span className="cfg-nav__icon cfg-nav__icon--grande" aria-hidden="true">
              <Icone size={24} />
            </span>
            <div>
              <h2 id="cfg-titulo">{atual.titulo}</h2>
              <p>{atual.resumo}</p>
            </div>
            <Icone className="cfg-hero__marca" size={132} aria-hidden="true" />
          </header>
          <Conteudo key={atual.id} />
        </section>
      </div>
    </div>
  )
}
