import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'
import { Button, InputText, useToast } from '@/design-system/components'
import * as authService from '@/services/authService'

export default function VerifyEmail() {
  const { token } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const handledRef = useRef(false)

  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [isExpired, setIsExpired] = useState(false)
  const [resendEmail, setResendEmail] = useState('')
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    if (handledRef.current || !token) return
    handledRef.current = true

    const verify = async () => {
      try {
        const result = await authService.verifyEmail(token)

        const verifiedParam = result.alreadyVerified ? 'already' : 'true'
        navigate(`/login?verified=${verifiedParam}`, { replace: true })
      } catch (error) {
        const message = error.response?.data?.message || 'Não foi possível verificar seu email.'
        setErrorMessage(message)
        setIsExpired(message.toLowerCase().includes('expirado'))
        setStatus('error')
      }
    }

    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
      setErrorMessage('Link de verificação inválido.')
      setStatus('error')
      return
    }

    verify()
  }, [navigate, token])

  const handleResend = async (event) => {
    event.preventDefault()

    if (!resendEmail.trim()) {
      toast.error('Informe seu email para reenviar a verificação.')
      return
    }

    setIsResending(true)

    try {
      await authService.resendVerification(resendEmail.trim())
      toast.success('Se a conta ainda não foi confirmada, o email chega em instantes.')
      navigate(`/register/email-sent?email=${encodeURIComponent(resendEmail.trim())}`, {
        replace: true,
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao reenviar email.')
    } finally {
      setIsResending(false)
    }
  }

  if (status === 'loading') {
    return (
      <AuthLayout activeAuth="register" titulo="Só um instante" humor="curioso" dia={5}>
        <div className="entrar__campos">
          <SpinnerDots center label="Confirmando seu email" />
          <p className="entrar__meio">Tô confirmando seu email.</p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      activeAuth="register"
      titulo={isExpired ? 'Esse link venceu' : 'Esse link não funcionou'}
      humor="preocupado"
      dia={5}
    >
      <form onSubmit={handleResend} className="entrar__campos" noValidate>
        <h2>Eu te mando outro</h2>
        <Recado tom="erro">{errorMessage}</Recado>
        <InputText
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
        />
        <Button type="submit" size="lg" fullWidth loading={isResending}>
          Mandar outro link
        </Button>
        <Link to="/register" className="entrar__link entrar__link--meio">
          Voltar pro cadastro
        </Link>
      </form>
    </AuthLayout>
  )
}
