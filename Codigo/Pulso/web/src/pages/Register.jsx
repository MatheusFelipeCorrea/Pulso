import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { AuthLayout, EntrarComGoogle } from '@/components/layouts/AuthLayout'
import { Button, InputText, InputPassword, Checkbox, useToast } from '@/design-system/components'
import { PasswordRulesChecklist } from '@/components/auth/PasswordStrengthHints'
import { AceiteDosTermos } from '@/components/features/auth/AceiteDosTermos.jsx'
import { registerSchema } from '@/schemas/authSchemas'
import * as authService from '@/services/authService'
import { SO_ESTES_SIMBOLOS, temCaractereRecusado } from '@/utils/passwordStrength.js'

export default function Register() {
  const toast = useToast()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emailServerError, setEmailServerError] = useState('')

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      nome: '',
      email: '',
      senha: '',
      confirmarSenha: '',
      aceitarTermos: false,
    },
  })

  const valores = watch()
  const { senha } = valores
  // confere o que tá escrito agora: esperar sair do campo travava o botão de quem marca os termos por último
  const canSubmit = registerSchema.safeParse(valores).success && !isSubmitting

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    setEmailServerError('')

    try {
      const result = await authService.register(data)
      navigate(`/register/email-sent?email=${encodeURIComponent(result.email)}`)
    } catch (error) {
      const message = error.response?.data?.message || 'Erro ao cadastrar. Tente novamente.'

      if (error.response?.status === 409) {
        setEmailServerError(message)
      } else {
        toast.error(message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      activeAuth="register"
      titulo="Bora começar"
      texto="Leva uns 30 segundos e não pede cartão."
      abas
      dia={5}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="entrar__campos" noValidate>
        <Controller
          name="nome"
          control={control}
          render={({ field }) => (
            <InputText
              {...field}
              label="Como você se chama?"
              autoComplete="name"
              placeholder="Seu nome"
              error={errors.nome?.message}
            />
          )}
        />
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <InputText
              {...field}
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="voce@email.com"
              error={emailServerError || errors.email?.message}
              onChange={(e) => {
                setEmailServerError('')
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
              label="Cria uma senha"
              error={temCaractereRecusado(field.value) ? SO_ESTES_SIMBOLOS : undefined}
              autoComplete="new-password"
              onChange={(e) => {
                field.onChange(e)
                // uma senha só: dá pra ver o que digitou no olhinho, e a API ainda pede a confirmação
                setValue('confirmarSenha', e.target.value, { shouldValidate: true })
              }}
            />
          )}
        />
        <PasswordRulesChecklist password={senha} />

        <Controller
          name="aceitarTermos"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={field.value}
              onChange={field.onChange}
              label={<AceiteDosTermos />}
              error={errors.aceitarTermos?.message}
            />
          )}
        />

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={!canSubmit}>
          Criar conta
        </Button>
        <EntrarComGoogle />
      </form>
    </AuthLayout>
  )
}
