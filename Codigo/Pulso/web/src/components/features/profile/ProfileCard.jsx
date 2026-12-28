/** Cartão padrão das telas de perfil e configurações. */
export function ProfileCard({ titulo, descricao, icone: Icone, perigo = false, children }) {
  return (
    <section className={`profile-card${perigo ? ' profile-card--perigo' : ''}`}>
      <header className="profile-card__header">
        {Icone ? (
          <span className="profile-card__icon" aria-hidden="true">
            <Icone size={18} />
          </span>
        ) : null}
        <div>
          <h2>{titulo}</h2>
          {descricao ? <p>{descricao}</p> : null}
        </div>
      </header>
      {children}
    </section>
  )
}
