import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'

export default function ForgotPasswordEmailSent() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')

  return (
    <AuthLayout activeAuth="login" titulo="Link a caminho" texto="Dá uma olhada no seu email.">
      <div className="entrar__campos">
        <h2>Olha seu email</h2>
        <p>
          Se tiver uma conta com <strong>{email || 'esse email'}</strong>, o link chega em instantes. Ele vale por 1
          hora.
        </p>
        <Recado titulo="Não chegou?">Olha no spam. Às vezes demora um minutinho.</Recado>
        <Link to="/login" className="publico-botao publico-botao--largo">
          Voltar pra entrar
        </Link>
        <Link to="/forgot-password" className="entrar__link entrar__link--meio">
          Errei o email
        </Link>
      </div>
    </AuthLayout>
  )
}
