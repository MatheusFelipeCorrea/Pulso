import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCheck, Settings2 } from 'lucide-react'
import { Aviso } from '@/components/features/notifications/Aviso.jsx'
import { separarPorDia } from '@/components/features/notifications/avisos.js'
import { Sino } from '@/components/illustrations/desenhos/Sino.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { useAbrirAviso } from '@/hooks/useAbrirAviso.js'
import { useNotificationCount, useNotificationList } from '@/hooks/useNotifications.js'

export default function NotificationsPage() {
  const [quais, setQuais] = useState('todas')
  const { quantidade } = useNotificationCount()
  const { notificacoes, loading, loadingMore, falhou, hasMore, loadMore, reload } = useNotificationList({
    lida: quais === 'novas' ? false : null,
    limite: 30,
  })
  const { ler, lerTudo, abrir, lendo } = useAbrirAviso()

  return (
    <Tela
      titulo="Notificações"
      acoes={
        <>
          <Link to="/settings/notificacoes" className="voltar">
            <Settings2 size={18} aria-hidden="true" />
            Escolher avisos
          </Link>
          <Button leftIcon={<CheckCheck size={18} />} onClick={lerTudo} disabled={!quantidade}>
            Marcar tudo como lido
          </Button>
        </>
      }
    >
      <Chips
        aria-label="Quais avisos"
        value={quais}
        onChange={setQuais}
        options={[
          { value: 'todas', label: 'Todas' },
          { value: 'novas', label: quantidade ? `Não lidas ${quantidade}` : 'Não lidas' },
        ]}
      />
      {falhou && !notificacoes.length ? (
        <ErrorState
          title="Não consegui abrir os avisos"
          message="Foi só a busca que falhou."
          onRetry={() => reload()}
        />
      ) : loading && !notificacoes.length ? (
        <div className="avisos" aria-busy="true">
          <Skeleton variant="card" height={84} />
          <Skeleton variant="card" height={84} />
          <Skeleton variant="card" height={84} />
        </div>
      ) : notificacoes.length ? (
        <>
          {separarPorDia(notificacoes).map(({ titulo, itens }) => (
            <section key={titulo}>
              <h2 className="titulo-parte">{titulo}</h2>
              <ul className="avisos">
                {itens.map((aviso) => (
                  <Aviso key={aviso.id} aviso={aviso} onAbrir={abrir} onLer={ler} lendo={lendo === aviso.id} />
                ))}
              </ul>
            </section>
          ))}
          {hasMore ? (
            <div className="avisos__mais">
              <Button variant="outline" loading={loadingMore} onClick={loadMore}>
                Ver mais antigas
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          title={quais === 'novas' ? 'Tudo lido' : 'Nada por aqui ainda'}
          description="Quando uma conta chegar perto ou um limite apertar, eu te aviso aqui."
          desenho={<Sino />}
        />
      )}
    </Tela>
  )
}
