import { useEffect } from 'react'
import { matchPath, useLocation } from 'react-router-dom'

const INICIAL = 'Pulso, o pulso da sua vida financeira'

const TITULOS = [
  ['/', INICIAL],
  ['/login', 'Entrar'],
  ['/register/*', 'Criar conta'],
  ['/verify-email/*', 'Confirmar email'],
  ['/forgot-password/*', 'Esqueci a senha'],
  ['/reset-password/*', 'Nova senha'],
  ['/auth/callback', 'Entrando'],
  ['/termos', 'Termos de uso'],
  ['/privacidade', 'Política de privacidade'],
  ['/dashboard', 'Início'],
  ['/transactions', 'Transações'],
  ['/transport-voucher', 'Vale-transporte'],
  ['/budget', 'Orçamento'],
  ['/calendar', 'Calendário'],
  ['/debts', 'Dívidas'],
  ['/goals', 'Metas'],
  ['/trips', 'Viagens'],
  ['/trips/*', 'Viagem'],
  ['/groups', 'Grupos'],
  ['/groups/*', 'Grupo'],
  ['/purchase-planning', 'Planejar compras'],
  ['/expense-split', 'Dividir gastos'],
  ['/reports', 'Relatórios'],
  ['/insights', 'Insights'],
  ['/chatbot', 'Assistente'],
  ['/achievements', 'Conquistas'],
  ['/notifications', 'Notificações'],
  ['/profile', 'Meu perfil'],
  ['/settings/*', 'Configurações'],
  ['/design-system', 'Componentes'],
]

export function tituloDe(pathname) {
  const nome = TITULOS.find(([rota]) => matchPath(rota, pathname))?.[1] ?? 'Página não encontrada'
  return nome === INICIAL ? nome : `${nome} | Pulso`
}

/** O nome da aba acompanha a tela: ajuda no histórico, com várias abas e no leitor de tela. */
export function useTituloDaPagina() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = tituloDe(pathname)
  }, [pathname])
}
