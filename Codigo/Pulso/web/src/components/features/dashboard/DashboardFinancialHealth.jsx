import { CircleAlert, CircleCheck } from 'lucide-react'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

const NOMES = { fluxo: 'Fluxo', orcamento: 'Orçamento', metas: 'Metas' }

const faixa = (nota) => {
  if (nota >= 81) return { cor: 'var(--ds-color-success)', humor: 'comemorando' }
  if (nota >= 61) return { cor: 'var(--ds-color-success)', humor: 'feliz' }
  if (nota > 40) return { cor: 'var(--ds-color-warning)', humor: 'curioso' }
  return { cor: 'var(--ds-color-danger)', humor: 'preocupado' }
}

export function DashboardFinancialHealth({ saude, loading }) {
  const nota = Math.max(0, Math.min(100, Number(saude?.score ?? 0)))
  const { cor, humor } = faixa(nota)
  return (
    <Quadro titulo="Saúde financeira">
      {loading ? (
        <Skeleton variant="card" height={260} />
      ) : (
        <>
          <div className="saude" style={{ '--cor': cor }}>
            <div className="saude__arco">
              <svg viewBox="0 0 200 112" role="img" aria-label={`Nota ${nota} de 100, ${saude?.label ?? ''}`}>
                <path d="M16 100a84 84 0 0 1 168 0" pathLength="100" />
                <path
                  d="M16 100a84 84 0 0 1 168 0"
                  pathLength="100"
                  strokeDasharray={`${nota} 100`}
                  visibility={nota ? undefined : 'hidden'}
                />
              </svg>
              <strong aria-hidden="true">{nota}</strong>
              <span aria-hidden="true">{saude?.label}</span>
            </div>
            <p>{saude?.mensagem}</p>
            <Pulsinho humor={humor} tamanho={74} />
          </div>
          <ul>
            {(saude?.checklist ?? []).map((item) => (
              <Linha
                key={item.id}
                as="li"
                icone={
                  <Tile cor={item.ok ? 'verde' : 'vermelho'} tamanho={36}>
                    {item.ok ? <CircleCheck size={18} /> : <CircleAlert size={18} />}
                  </Tile>
                }
                nome={
                  <>
                    {NOMES[item.id] ?? 'Geral'}
                    <span className="sr-only">{item.ok ? ', tudo certo' : ', precisa de atenção'}</span>
                  </>
                }
                apoio={item.texto}
              />
            ))}
          </ul>
        </>
      )}
    </Quadro>
  )
}
