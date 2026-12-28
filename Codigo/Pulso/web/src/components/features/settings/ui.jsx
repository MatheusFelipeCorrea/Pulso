/** Peças das telas de configurações: grupo com título e linhas "texto à esquerda, controle à direita". */
export function Grupo({ titulo, children }) {
  return (
    <section className="cfg-group">
      {titulo ? <h3>{titulo}</h3> : null}
      <div className="cfg-group__card">{children}</div>
    </section>
  )
}

export function Linha({ icone: Icone, titulo, descricao, children }) {
  return (
    <div className="cfg-row">
      {Icone ? (
        <span className="cfg-row__icon" aria-hidden="true">
          <Icone size={18} />
        </span>
      ) : null}
      <div className="cfg-row__text">
        <strong>{titulo}</strong>
        {descricao ? <span>{descricao}</span> : null}
      </div>
      {children ? <div className="cfg-row__control">{children}</div> : null}
    </div>
  )
}

export function Aviso({ erro, onRetry }) {
  if (!erro) return null
  return (
    <p className="profile-erro" role="alert">
      {erro}{' '}
      {onRetry ? (
        <button type="button" className="profile-link" onClick={onRetry}>
          Tentar de novo
        </button>
      ) : null}
    </p>
  )
}
