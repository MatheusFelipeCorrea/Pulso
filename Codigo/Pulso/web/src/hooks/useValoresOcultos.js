import { useSyncExternalStore } from 'react'
import { assinarValoresOcultos, definirValoresOcultos, valoresOcultos } from '@/design-system/utils/valoresOcultos.js'

export function useValoresOcultos() {
  const ocultos = useSyncExternalStore(assinarValoresOcultos, valoresOcultos)
  return [ocultos, definirValoresOcultos]
}
