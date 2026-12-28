import { useCallback, useEffect, useState } from 'react'
import { mensagemDeErro } from '@/utils/modoUso.js'

/** Carga simples com erro e "tentar de novo". `buscar` precisa ser estável. */
export function useCarregar(buscar, mensagemPadrao) {
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState(null)

  const carregar = useCallback(async () => {
    try {
      setDados(await buscar())
      setErro(null)
    } catch (falha) {
      setErro(mensagemDeErro(falha, mensagemPadrao))
    }
  }, [buscar, mensagemPadrao])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o estado só muda depois da resposta
    carregar()
  }, [carregar])

  return { dados, setDados, erro, carregar }
}
