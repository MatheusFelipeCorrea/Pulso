import { useCallback } from 'react'
import { useAppDispatch } from '@/store/hooks'
import { setUser } from '@/store/slices/authSlice'
import { getMe } from '@/services/authService'

/** Recarrega o usuário da sessão, para menu e topo refletirem nome, foto e modo novos. */
export function useAtualizarUsuario() {
  const dispatch = useAppDispatch()

  return useCallback(async () => {
    try {
      dispatch(setUser(await getMe()))
    } catch {
      /* o dado já foi salvo; o menu atualiza no próximo carregamento */
    }
  }, [dispatch])
}
