import { useEffect, useState } from 'react'

/** O valor só passa adiante quando a pessoa para de digitar. */
export function useAtraso(valor, ms = 300) {
  const [parado, setParado] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setParado(valor), ms)
    return () => clearTimeout(t)
  }, [valor, ms])
  return parado
}
