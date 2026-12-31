import { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'
import { useToast } from '@/design-system/components'
import { exchangeOAuth, getMe } from '@/services/authService'
import { setUser } from '@/store/slices/authSlice'
import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { peekReturnPath } from '@/utils/returnPath.js'

export default function AuthCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const toast = useToast()
  const handledRef = useRef(false)

  const error = searchParams.get('error')
  const message = searchParams.get('message')
  const exchange = searchParams.get('exchange')

  useEffect(() => {
    if (handledRef.current) return

    if (error || !exchange) {
      handledRef.current = true
      return
    }

    handledRef.current = true

    const completeLogin = async () => {
      try {
        await exchangeOAuth(exchange)
        const user = await getMe()
        dispatch(setUser(user))
        navigate(peekReturnPath() ?? DEFAULT_AUTHENTICATED_ROUTE, { replace: true })
      } catch {
        toast.error('Não foi possível concluir o login. Tente novamente.')
        navigate('/login', { replace: true })
      }
    }

    completeLogin()
  }, [dispatch, error, exchange, navigate, toast])

  if (error || !exchange) {
    return (
      <AuthLayout activeAuth="login" titulo="Não deu pra entrar" humor="preocupado">
        <div className="entrar__campos">
          <h2>Tenta mais uma vez</h2>
          <Recado tom="erro">
            {error
              ? message || 'O Google não terminou a entrada.'
              : 'Esse link não tem o que eu preciso pra te reconhecer.'}
          </Recado>
          <p>Pode ser com o Google de novo ou com seu email e senha.</p>
          <Link to="/login" className="publico-botao publico-botao--largo">
            Voltar pra entrar
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout activeAuth="login" titulo="Oi de novo">
      <div className="entrar__campos">
        <SpinnerDots center label="Entrando" />
        <p className="entrar__meio">Tô te colocando pra dentro.</p>
      </div>
    </AuthLayout>
  )
}
