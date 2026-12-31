import { Link } from 'react-router-dom'

const abrirAoLado = { target: '_blank', rel: 'noopener noreferrer', onClick: (e) => e.stopPropagation() }

export function AceiteDosTermos() {
  return (
    <span className="entrar__aceite">
      Li e aceito os{' '}
      <Link to="/termos" {...abrirAoLado}>
        termos de uso
      </Link>{' '}
      e a{' '}
      <Link to="/privacidade" {...abrirAoLado}>
        privacidade
      </Link>
      , e tenho 18 anos ou mais
    </span>
  )
}
