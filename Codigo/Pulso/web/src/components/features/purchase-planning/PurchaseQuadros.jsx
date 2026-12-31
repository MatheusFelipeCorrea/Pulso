import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronRight, Lightbulb } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { BarrasDeitadas } from '@/components/tela/Graficos.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import { capitalizeNomeItem, CATEGORIA_LABELS, getCategoryIconConfig } from '@/utils/purchasePlanningUtils.js'

function IconeDaCategoria({ categoria }) {
  const { icon, color } = getCategoryIconConfig(categoria)
  return <Tile cor={color}>{resolveBadgeIcon(icon, { size: 19 })}</Tile>
}

/** Comprados, desejos por categoria e dicas. */
export function PurchaseQuadros({ comprados = [], resumo, onAbrir }) {
  const categorias = Object.entries(resumo?.categorias ?? {}).filter(([, c]) => c.quantidade > 0)
  const dicas = resumo?.dicas ?? []
  return (
    <div className="duas">
      <Quadro titulo="Já comprei">
        {comprados.length ? (
          <ul>
            {comprados.map((c) => (
              <li key={c.id}>
                <Linha
                  onClick={() => onAbrir?.(c)}
                  icone={<IconeDaCategoria categoria={c.categoria} />}
                  nome={capitalizeNomeItem(c.nome)}
                  apoio={
                    c.compradoEm ? format(parseISO(c.compradoEm), "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : null
                  }
                  valor={formatCurrency(Number(c.valorEstimado))}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                  <span className="sr-only">Ver histórico</span>
                </Linha>
              </li>
            ))}
          </ul>
        ) : (
          <p className="vazio-curto">Quando você marcar &quot;Comprei!&quot;, aparece aqui.</p>
        )}
      </Quadro>
      {categorias.length ? (
        <Quadro titulo="Seus desejos por tipo">
          <BarrasDeitadas
            rotulo="Desejos por tipo"
            itens={categorias.map(([id, c]) => ({
              id,
              nome: c.label ?? CATEGORIA_LABELS[id],
              valor: Number(c.total),
              texto: formatCurrency(Number(c.total)),
              apoio: `${c.quantidade} ${c.quantidade === 1 ? 'desejo' : 'desejos'}`,
              cor: getCategoryIconConfig(id).color,
              icone: <IconeDaCategoria categoria={id} />,
            }))}
          />
          {dicas.length ? (
            <ul className="desejo-dicas" aria-label="Dicas">
              {dicas.slice(0, 2).map((d) => (
                <li key={d.id}>
                  <Lightbulb size={18} aria-hidden="true" />
                  {d.texto}
                </li>
              ))}
            </ul>
          ) : null}
        </Quadro>
      ) : null}
    </div>
  )
}
