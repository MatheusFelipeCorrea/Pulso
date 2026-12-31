import { NavLink } from 'react-router-dom'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { PONTOS_DO_VALE, Vale } from '@/components/illustrations/Vale.jsx'
import * as authService from '@/services/authService'
import { GoogleIcon } from '@/components/features/auth/GoogleIcon.jsx'

/** Páginas de entrar: o vale de fundo, a frase de um lado e o cartão do outro. */
export function AuthLayout({ children, activeAuth = null, titulo, texto, humor = 'feliz', abas = false, dia = 27 }) {
  return (
    <div className="publico entrar vale-ceu" data-hora={dia > 23 ? 3 : 0}>
      <PublicHeader activeAuth={activeAuth} />
      <div className="entrar__mundo" aria-hidden="true">
        <Vale dia={dia} />
        <span style={{ left: `${PONTOS_DO_VALE.x[13]}%`, top: `${PONTOS_DO_VALE.y[13]}%` }}>
          <Pulsinho humor={humor} tamanho={118} />
        </span>
      </div>
      <main className="publico-largura entrar__linha">
        <div className="entrar__fala">
          <h1>{titulo}</h1>
          {texto ? <p>{texto}</p> : null}
        </div>
        <div className="entrar__cartao">
          {abas ? (
            <nav className="entrar__abas" aria-label="Entrar ou criar conta">
              <NavLink to="/login">Entrar</NavLink>
              <NavLink to="/register">Criar conta</NavLink>
            </nav>
          ) : null}
          {children}
        </div>
      </main>
    </div>
  )
}

/** Separador e botão do Google, iguais em entrar e criar conta. */
export function EntrarComGoogle() {
  return (
    <>
      <p className="entrar__ou">ou</p>
      <button type="button" className="entrar__google" onClick={authService.loginWithGoogle}>
        <GoogleIcon />
        Continuar com o Google
      </button>
    </>
  )
}

/** Recado dentro do cartão. `alerta` avisa o leitor de tela na hora. */
export function Recado({ titulo, children, tom = 'suave' }) {
  return (
    <div className={`entrar__recado entrar__recado--${tom}`} role={tom === 'suave' ? undefined : 'alert'}>
      {titulo ? <strong>{titulo}</strong> : null}
      {children}
    </div>
  )
}
