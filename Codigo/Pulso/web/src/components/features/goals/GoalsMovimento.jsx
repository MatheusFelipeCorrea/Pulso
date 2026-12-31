import { format, isToday, isYesterday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { BarrasDeitadas } from '@/components/tela/Graficos.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import { GoalIcon } from './goalIcons.jsx'

const TIPOS = [
  { chave: 'curtoPrazo', nome: 'Até 6 meses', cor: 'roxo' },
  { chave: 'longoPrazo', nome: 'Mais de 6 meses', cor: 'azul' },
  { chave: 'pausadas', nome: 'Pausadas', cor: 'ambar' },
  { chave: 'concluidas', nome: 'Realizadas', cor: 'verde' },
]

const quando = (iso) => {
  const d = parseISO(iso)
  if (isToday(d)) return 'Hoje'
  if (isYesterday(d)) return 'Ontem'
  return format(d, "d 'de' MMMM", { locale: ptBR })
}

/** O que entrou nas metas e como elas se dividem. */
export function GoalsMovimento({ resumo }) {
  const atividade = resumo?.atividadeRecente ?? []
  const tipos = TIPOS.map((t) => ({ ...t, ...resumo?.categorias?.[t.chave] })).filter((t) => t.quantidade > 0)
  if (!tipos.length) return null
  return (
    <div className="duas">
      <Quadro titulo="Últimas vezes que você guardou">
        {atividade.length ? (
          <ul>
            {atividade.map((a) => {
              const chegou = a.tipo === 'meta_concluida'
              return (
                <Linha
                  key={a.id}
                  as="li"
                  icone={<GoalIcon nome={a.metaNome} id={a.metaId} />}
                  nome={a.metaNome}
                  apoio={chegou ? `Meta realizada, ${quando(a.data).toLowerCase()}` : quando(a.data)}
                  valor={`${chegou ? '' : '+ '}${formatCurrency(Number(a.valor))}`}
                  tom="entrou"
                />
              )
            })}
          </ul>
        ) : (
          <p className="vazio-curto">Quando você guardar, aparece aqui.</p>
        )}
      </Quadro>
      <Quadro titulo="Suas metas somadas">
        <BarrasDeitadas
          rotulo="Valor das metas por tipo"
          itens={tipos.map((t) => ({
            id: t.chave,
            nome: t.nome,
            valor: Number(t.total),
            texto: formatCurrency(Number(t.total)),
            apoio: `${t.quantidade} ${t.quantidade === 1 ? 'meta' : 'metas'}`,
            cor: `var(--ds-mod-${t.cor}-solid)`,
          }))}
        />
      </Quadro>
    </div>
  )
}
