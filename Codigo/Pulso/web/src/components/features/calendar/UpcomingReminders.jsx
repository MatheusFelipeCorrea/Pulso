import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import { agruparLembretes, LinhaDeLembrete } from './lembretes.jsx'

export function UpcomingReminders({ items = [], onCreate, ...acoes }) {
  const partes = agruparLembretes(items)
  return (
    <Quadro titulo="O que vem por aí">
      {partes.length === 0 ? (
        <EmptyState
          title="Nada pra vencer"
          description="Anota uma conta ou compromisso que eu te aviso antes."
          action={{ label: 'Novo lembrete', onClick: onCreate }}
          size="compact"
          humor="dormindo"
        />
      ) : (
        <div className="cal-partes">
          {partes.map((parte) => (
            <section key={parte.id} className={`cal-parte cal-parte--${parte.id}`}>
              <header>
                <h3>{parte.titulo}</h3>
                {parte.total ? <span>{formatCurrency(parte.total)}</span> : null}
              </header>
              <ul>
                {parte.lista.map((item) => (
                  <LinhaDeLembrete key={item.id} item={item} {...acoes} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Quadro>
  )
}
