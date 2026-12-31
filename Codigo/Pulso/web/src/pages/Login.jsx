import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AuthLayout, EntrarComGoogle, Recado } from '@/components/layouts/AuthLayout'
import { Button, InputText, InputPassword, Checkbox, useToast } from '@/design-system/components'
import { loginSchema } from '@/schemas/authSchemas'
import * as authService from '@/services/authService'
import { setUser } from '@/store/slices/authSlice'
import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'
import { peekReturnPath } from '@/utils/returnPath.js'

export default function Login() {
  const toast = useToast()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()
  const toastShownRef = useRef(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [credentialsError, setCredentialsError] = useState('')
  const [showResendVerification, setShowResendVerification] = useState(false)
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('')
  const [isResending, setIsResending] = useState(false)

  const {
    control,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      senha: '',
      lembrarMe: false,
    },
  })

  const email = watch('email')
  const senha = watch('senha')
  const canSubmit = email.trim().length > 0 && senha.length > 0 && !isSubmitting

  useEffect(() => {
    if (toastShownRef.current) return

    if (searchParams.get('verified') === 'true') {
      toastShownRef.current = true
      toast.success('Email verificado com sucesso! Faça login para continuar.')
    } else if (searchParams.get('verified') === 'already') {
      toastShownRef.current = true
      toast.info('Este email já estava verificado. Faça login para continuar.')
    }
  }, [searchParams, toast])

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    setCredentialsError('')
    setShowResendVerification(false)

    try {
      const result = await authService.login(data)
      dispatch(setUser(result.user))
      toast.success(`Oi, ${result.user.nome.split(' ')[0]}!`)
      navigate(peekReturnPath() ?? DEFAULT_AUTHENTICATED_ROUTE, { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Erro ao fazer login. Tente novamente.'
      const status = error.response?.status

      if (status === 403) {
        setShowResendVerification(true)
        setPendingVerificationEmail(getValues('email').trim().toLowerCase())
      } else if (status === 401) {
        setCredentialsError(message)
      } else {
        toast.error(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendVerification = async () => {
    const email = pendingVerificationEmail || getValues('email').trim().toLowerCase()

    setIsResending(true)

    try {
      await authService.resendVerification(email)
      toast.success('Se a conta ainda não foi confirmada, o email chega em instantes.')
      navigate(`/register/email-sent?email=${encodeURIComponent(email)}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Não foi possível reenviar o email. Tente novamente.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout activeAuth="login" titulo="Oi de novo" texto="Seu dinheiro tava te esperando." abas>
      <form onSubmit={handleSubmit(onSubmit)} className="entrar__campos" noValidate>
        {credentialsError ? <Recado tom="erro">{credentialsError}</Recado> : null}
        {showResendVerification ? (
          <Recado titulo="Falta confirmar seu email" tom="aviso">
            Te mandei um link quando você criou a conta.{' '}
            <button type="button" onClick={handleResendVerification} disabled={isResending}>
              {isResending ? 'Mandando' : 'Mandar de novo'}
            </button>
          </Recado>
        ) : null}

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <InputText
              {...field}
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="voce@email.com"
              error={errors.email?.message}
              onChange={(e) => {
                setCredentialsError('')
                setShowResendVerification(false)
                field.onChange(e)
              }}
            />
          )}
        />
        <Controller
          name="senha"
          control={control}
          render={({ field }) => (
            <InputPassword
              {...field}
              label="Senha"
              autoComplete="current-password"
              error={errors.senha?.message}
              onChange={(e) => {
                setCredentialsError('')
                field.onChange(e)
              }}
            />
          )}
        />

        <div className="entrar__opcoes">
          <Controller
            name="lembrarMe"
            control={control}
            render={({ field }) => <Checkbox checked={field.value} onChange={field.onChange} label="Lembrar de mim" />}
          />
          <Link to="/forgot-password" className="entrar__link">
            Esqueci a senha
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={!canSubmit}>
          Entrar
        </Button>
        <EntrarComGoogle />
      </form>
    </AuthLayout>
  )
}
