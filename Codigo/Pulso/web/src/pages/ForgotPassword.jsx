import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { AuthLayout, Recado } from '@/components/layouts/AuthLayout'
import { Button, InputText } from '@/design-system/components'
import { forgotPasswordSchema } from '@/schemas/authSchemas'
import * as authService from '@/services/authService'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
    },
  })

  const email = watch('email')
  const canSubmit = isValid && email.trim() && !isSubmitting

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    setSubmitError('')

    try {
      await authService.forgotPassword(data.email)
      navigate(`/forgot-password/email-sent?email=${encodeURIComponent(data.email.trim().toLowerCase())}`)
    } catch (error) {
      setSubmitError(error.response?.data?.message || 'Erro ao enviar email de recuperação. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      activeAuth="login"
      titulo="Acontece com todo mundo"
      texto="Eu te ajudo a criar outra senha."
      humor="curioso"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="entrar__campos" noValidate>
        <h2>Qual é o email da conta?</h2>
        <p>Eu mando um link pra você criar outra senha.</p>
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
              error={submitError || errors.email?.message}
              onChange={(e) => {
                setSubmitError('')
                field.onChange(e)
              }}
            />
          )}
        />
        <Recado>Entrou pelo Google e nunca criou senha? Usa o botão do Google, não precisa recuperar nada.</Recado>
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={!canSubmit}>
          Mandar o link
        </Button>
        <Link to="/login" className="entrar__link entrar__link--meio">
          Lembrei, quero entrar
        </Link>
      </form>
    </AuthLayout>
  )
}
