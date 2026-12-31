import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Check, Plus } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { aparenciaDaMeta, DesenhoDaMeta } from '@/components/features/goals/goalIcons.jsx'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { corCheia, corDoItem } from '@/components/tela/cores.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import { roundMoney } from '@/utils/debtBalanceUtils.js'
import { calcProgressoMeta } from '@/utils/goalBalanceUtils.js'
import { mergeMetaAportes } from '@/utils/groupDetailUtils.js'
import { nomeNoGrupo } from '../aparencia.js'

const NENHUMA = []

/** Quanto cada pessoa já pôs perto da parte dela, dividindo igual. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function potesDaMeta(meta, membros = []) {
  const parte = membros.length ? Number(meta.valorAlvo) / membros.length : 0
  return mergeMetaAportes(meta, membros).map((a) => {
    const posto = Number(a.total)
    return {
      ...a,
      posto,
      falta: Math.max(0, roundMoney(parte - posto)),
      cheio: parte > 0 ? Math.min(100, (posto / parte) * 100) : 0,
    }
  })
}

export function GroupDinheiro({
  meta,
  metasLista = NENHUMA,
  membros = NENHUMA,
  onCreateGoal,
  onContribute,
  canAddMeta = true,
  isAdmin = true,
}) {
  const lista = metasLista.length ? metasLista : meta ? [meta] : []
  const [escolhida, setEscolhida] = useState(null)
  const atual = lista.find((m) => m.id === escolhida) ?? lista.find((m) => m.status === 'ATIVA') ?? lista[0]

  if (!atual) {
    return (
      <EmptyState
        title="Ainda não tem dinheiro pra juntar"
        description={
          isAdmin
            ? 'Cria uma meta e cada um põe a sua parte. Todo mundo vê quanto falta.'
            : 'Quando alguém que cuida do grupo criar uma meta, você põe a sua parte aqui.'
        }
        desenho={<Potes />}
        action={
          isAdmin ? { label: 'Criar meta do grupo', onClick: onCreateGoal, leftIcon: <Plus size={18} /> } : undefined
        }
      />
    )
  }

  const { valorAtual, valorAlvo, valorRestante, percentual } = calcProgressoMeta(atual)
  const feita = atual.status === 'CONCLUIDA'

  return (
    <div className="grupo-dinheiro">
      <div className="dividas-filtros">
        {lista.length > 1 ? (
          <Chips
            aria-label="Metas do grupo"
            value={atual.id}
            onChange={setEscolhida}
            options={lista.map((m) => ({ value: m.id, label: m.nome }))}
          />
        ) : null}
        {isAdmin && canAddMeta ? (
          <Button variant="secondary" leftIcon={<Plus size={18} />} onClick={onCreateGoal}>
            Nova meta
          </Button>
        ) : null}
      </div>
      <div className="duas duas--larga">
        <Quadro
          titulo="Quem colocou quanto"
          texto={`Dividindo igual, dá ${formatCurrency(valorAlvo / Math.max(1, membros.length))} pra cada`}
        >
          <ul className="potes">
            {potesDaMeta(atual, membros).map((p) => {
              const nome = nomeNoGrupo(p)
              return (
                <li key={p.usuarioId}>
                  <strong>{formatCurrency(p.posto)}</strong>
                  <span
                    className="pote"
                    style={{ '--cor': corCheia(corDoItem(nome.toLowerCase())), '--cheio': `${p.cheio}%` }}
                    aria-hidden="true"
                  >
                    <Avatar name={nome} src={p.urlAvatar} size="md" fallback="color" />
                  </span>
                  <b>{nome}</b>
                  {p.falta > 0 ? (
                    `Falta ${formatCurrency(p.falta)}`
                  ) : (
                    <span className="potes__ok">
                      <Check size={16} aria-hidden="true" />
                      Pôs a parte
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </Quadro>
        <Cartaz
          as="section"
          aria-label={`Meta ${atual.nome}`}
          {...aparenciaDaMeta(atual)}
          parte={percentual}
          icone={<DesenhoDaMeta nome={atual.nome} size={18} />}
          nome={atual.nome}
          selo={feita ? 'Realizada' : `${Math.round(percentual)}%`}
          rodape={
            feita ? null : (
              <button
                type="button"
                className="btn-heroi btn-heroi--claro grupo-dinheiro__por"
                onClick={() => onContribute?.(atual.id)}
              >
                <Plus size={18} aria-hidden="true" />
                Colocar dinheiro
              </button>
            )
          }
        >
          <div>
            Juntaram
            <strong className="cartaz__valor">{formatCurrency(valorAtual)}</strong>
            {valorRestante > 0
              ? `Faltam ${formatCurrency(valorRestante)} de ${formatCurrency(valorAlvo)}`
              : `de ${formatCurrency(valorAlvo)}`}
          </div>
          {atual.prazo ? (
            <p className="cartaz__dica">
              Até {format(parseISO(atual.prazo), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          ) : null}
        </Cartaz>
      </div>
    </div>
  )
}
