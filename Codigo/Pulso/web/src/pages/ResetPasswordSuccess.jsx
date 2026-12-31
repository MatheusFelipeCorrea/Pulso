import { Link } from 'react-router-dom'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'

export default function ResetPasswordSuccess() {
  return (
    <AuthLayout activeAuth="login" titulo="Senha trocada" texto="Tá tudo certo com a sua conta." humor="comemorando">
      <div className="entrar__campos">
        <h2>Pronto, já pode entrar</h2>
        <Recado>Não passa essa senha pra ninguém. O Pulso nunca vai te pedir ela por mensagem.</Recado>
        <Link to="/login" className="publico-botao publico-botao--largo">
          Entrar
        </Link>
      </div>
    </AuthLayout>
  )
}
