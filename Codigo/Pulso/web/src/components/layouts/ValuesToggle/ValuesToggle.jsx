import { Eye, EyeOff } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { useValoresOcultos } from '@/hooks/useValoresOcultos.js'

export function ValuesToggle() {
  const [ocultos, setOcultos] = useValoresOcultos()

  return (
    <IconButton
      variant="ghost"
      size="md"
      tooltipPosition="bottom"
      ariaLabel={ocultos ? 'Mostrar valores' : 'Ocultar valores'}
      icon={ocultos ? <EyeOff size={20} /> : <Eye size={20} />}
      onClick={() => setOcultos(!ocultos)}
    />
  )
}
