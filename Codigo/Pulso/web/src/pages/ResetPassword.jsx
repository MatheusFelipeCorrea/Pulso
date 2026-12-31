import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'
import { Button, InputPassword, useToast } from '@/design-system/components'
import { PasswordRulesChecklist } from '@/components/auth/PasswordStrengthHints'
import { allPasswordRulesPassed, SO_ESTES_SIMBOLOS, temCaractereRecusado } from '@/utils/passwordStrength'
import { resetPasswordSchema } from '@/schemas/authSchemas'
import * as authService from '@/services/authService'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const validatedRef = useRef(false)

  const [pageStatus, setPageStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { control, handleSubmit, watch, setValue } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onChange',
    defaultValues: {
      senha: '',
      confirmarSenha: '',
    },
  })

  const senha = watch('senha')
  const recusado = temCaractereRecusado(senha)
  const canSubmit = allPasswordRulesPassed(senha) && !recusado && !isSubmitting

  useEffect(() => {
    if (validatedRef.current || !token) return
    validatedRef.current = true

    const validate = async () => {
      try {
        await authService.validateResetToken(token)
        setPageStatus('ready')
      } catch (error) {
        setErrorMessage(error.response?.data?.message || 'Link expirado ou inválido.')
        setPageStatus('error')
      }
    }

    if (!token) {
      setErrorMessage('Link de recuperação inválido.')
      setPageStatus('error')
      return
    }

    validate()
  }, [token])

  const onSubmit = async (data) => {
    setIsSubmitting(true)

    try {
      await authService.resetPassword({ token, ...data })
      navigate('/reset-password/success', { replace: true })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao alterar senha.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (pageStatus === 'loading') {
    return (
      <AuthLayout activeAuth="login" titulo="Só um instante" humor="curioso">
        <div className="entrar__campos">
          <SpinnerDots center label="Conferindo o link" />
          <p className="entrar__meio">Tô conferindo o link.</p>
        </div>
      </AuthLayout>
    )
  }

  if (pageStatus === 'error') {
    return (
      <AuthLayout activeAuth="login" titulo="Esse link não vale mais" humor="preocupado">
        <div className="entrar__campos">
          <h2>Pede outro, é rapidinho</h2>
          <Recado tom="erro">{errorMessage}</Recado>
          <Link to="/forgot-password" className="publico-botao publico-botao--largo">
            Pedir outro link
          </Link>
          <Link to="/login" className="entrar__link entrar__link--meio">
            Voltar pra entrar
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout activeAuth="login" titulo="Senha nova, vida nova" texto="Escolhe uma que só você saiba.">
      <form onSubmit={handleSubmit(onSubmit)} className="entrar__campos" noValidate>
        <h2>Cria uma senha nova</h2>
        <Controller
          name="senha"
          control={control}
          render={({ field }) => (
            <InputPassword
              {...field}
              label="Senha nova"
              error={recusado ? SO_ESTES_SIMBOLOS : undefined}
              autoComplete="new-password"
              onChange={(e) => {
                field.onChange(e)
                setValue('confirmarSenha', e.target.value, { shouldValidate: true })
              }}
            />
          )}
        />
        <PasswordRulesChecklist password={senha} />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={!canSubmit}>
          Trocar senha
        </Button>
      </form>
    </AuthLayout>
  )
}
