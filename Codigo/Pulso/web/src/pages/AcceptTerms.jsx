import { useState } from 'react'
import { AceiteDosTermos } from '@/components/features/auth/AceiteDosTermos.jsx'
import { AuthLayout } from '@/components/layouts/AuthLayout'
import { Button, Checkbox, useToast } from '@/design-system/components'
import { useAppDispatch } from '@/store/hooks'
import { clearUser, setUser } from '@/store/slices/authSlice'
import * as authService from '@/services/authService'

/** Última etapa antes do Pulso: aparece no lugar da tela pedida até a pessoa aceitar. */
export default function AcceptTerms() {
  const toast = useToast()
  const dispatch = useAppDispatch()
  const [aceito, setAceito] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const continuar = async (event) => {
    event.preventDefault()
    setSalvando(true)
    try {
      dispatch(setUser(await authService.aceitarTermos()))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  const sair = async () => {
    try {
      await authService.logout()
    } finally {
      dispatch(clearUser())
    }
  }

  return (
    <AuthLayout titulo="Só falta isso" texto="Dá uma olhada em como o Pulso funciona e cuida dos seus dados.">
      <form onSubmit={continuar} className="entrar__campos">
        <h2>Tudo certo por você?</h2>
        <Checkbox checked={aceito} onChange={setAceito} label={<AceiteDosTermos />} />
        <Button type="submit" size="lg" fullWidth loading={salvando} disabled={!aceito || salvando}>
          Continuar
        </Button>
        <button type="button" className="entrar__link entrar__link--meio" onClick={sair}>
          Sair da conta
        </button>
      </form>
    </AuthLayout>
  )
}
