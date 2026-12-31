import { useNavigate } from 'react-router-dom'
import { Home } from 'lucide-react'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useAppSelector } from '@/store/hooks'

export default function NotFound() {
  const navigate = useNavigate()
  const logado = useAppSelector((state) => state.auth.isAuthenticated)
  return (
    <main className="nao-encontrada">
      <Pulsinho humor="curioso" tamanho={150} />
      <h1>Essa página não existe</h1>
      <p>O link tá errado ou a página mudou de lugar.</p>
      <Button leftIcon={<Home size={18} />} onClick={() => navigate(logado ? '/dashboard' : '/', { replace: true })}>
        Voltar pro início
      </Button>
    </main>
  )
}
