import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'

/** Cada parte carrega e falha sozinha: enquanto não tem dados, espera ou oferece tentar de novo. */
export function Parte({ recurso, altura = 220, children }) {
  if (recurso.dados) return children
  if (recurso.carregando || !recurso.erro) return <Skeleton variant="card" height={altura} />
  return (
    <div className="ds-card ajustes-erro" role="alert">
      <p>{recurso.erro}</p>
      <Button variant="secondary" onClick={() => recurso.recarregar()}>
        Tentar de novo
      </Button>
    </div>
  )
}
