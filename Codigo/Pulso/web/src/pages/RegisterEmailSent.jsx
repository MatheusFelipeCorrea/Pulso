import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'
import { useToast } from '@/design-system/components'
import * as authService from '@/services/authService'

export default function RegisterEmailSent() {
  const [searchParams] = useSearchParams()
  const toast = useToast()
  const email = searchParams.get('email') || ''
  const [isResending, setIsResending] = useState(false)

  const handleResend = async () => {
    if (!email) {
      toast.error('Email não informado. Volte ao cadastro e tente novamente.')
      return
    }

    setIsResending(true)

    try {
      await authService.resendVerification(email)
      toast.success('Se a conta ainda não foi confirmada, o email chega em instantes.')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao reenviar email.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout activeAuth="register" titulo="Falta um clique" texto="É só confirmar que o email é seu." dia={5}>
      <div className="entrar__campos">
        <h2>Olha seu email</h2>
        <p>
          Se estiver tudo certo com o cadastro, o link chega em <strong>{email || 'seu email'}</strong>. É só clicar
          nele que sua conta tá pronta.
        </p>
        <Recado titulo="Não chegou?">Dá uma olhada no spam. Às vezes demora um minutinho.</Recado>
        <Link to="/login" className="publico-botao publico-botao--largo">
          Já cliquei, quero entrar
        </Link>
        <div className="entrar__opcoes">
          <button type="button" className="entrar__link" disabled={isResending || !email} onClick={handleResend}>
            {isResending ? 'Mandando' : 'Mandar de novo'}
          </button>
          <Link to="/register" className="entrar__link">
            Errei o email
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
