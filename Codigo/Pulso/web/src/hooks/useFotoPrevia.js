import { useEffect, useState } from 'react'

/** Endereço para mostrar a foto escolhida no aparelho, solto quando ela troca. */
export function useFotoPrevia(file) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!file) return undefined
    const nova = URL.createObjectURL(file)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o endereço só existe depois de criado
    setUrl(nova)
    return () => {
      URL.revokeObjectURL(nova)
      setUrl(null)
    }
  }, [file])
  return url
}
