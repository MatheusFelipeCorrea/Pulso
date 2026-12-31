import { Pencil, Plus } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { diasPraIr, falarFalta } from '@/components/features/trips/falasDaViagem.js'
import { IconeDoGasto } from '@/components/features/trips/TripQuadros.jsx'
import { Mala } from '@/components/illustrations/desenhos/Mala.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import {
  calcularSaldosViagem,
  formatGroupTripDate,
  formatGroupTripTotal,
  mergeTripMemberColumns,
} from '@/utils/groupDetailUtils.js'
import { formatExpenseValues } from '@/utils/tripDetailUtils.js'
import { TRIP_EXPENSE_CATEGORY_MAP } from '@/utils/tripExpenseCategories.js'
import { nomeNoGrupo } from '../aparencia.js'
import { GroupTransporte } from './GroupTransporte.jsx'

const NINGUEM = []

export function GroupViagem({
  grupoId,
  viagem,
  membros = NINGUEM,
  modoDivisao = 'PRETENSAO',
  onModoDivisaoChange,
  onLinkTrip,
  onAddExpense,
  onEditExpense,
  onEditTrip,
  isAdmin = true,
}) {
  if (!viagem) {
    return (
      <EmptyState
        title="Pra onde vocês vão?"
        description={
          isAdmin
            ? 'Põe uma viagem no grupo e cada um diz o que pretende gastar.'
            : 'Quando alguém que cuida do grupo puser uma viagem, você diz aqui o que pretende gastar.'
        }
        desenho={<Mala />}
        action={isAdmin ? { label: 'Vincular viagem', onClick: onLinkTrip, leftIcon: <Plus size={18} /> } : undefined}
      />
    )
  }

  const moeda = String(viagem.moeda || 'BRL').toUpperCase()
  const colunas = mergeTripMemberColumns(membros, viagem.membros)
  const saldos = calcularSaldosViagem(colunas, viagem.totalGrupo, modoDivisao)
  const gastos = colunas.flatMap((m) => m.despesas.map((d) => ({ ...d, dono: m })))
  const total = formatGroupTripTotal(viagem)
  // saldo em reais com cotação faltando seria pela metade (PULSO-TASK-234)
  const semCotacao = Boolean(viagem.cotacaoIndisponivel)
  const igual = modoDivisao === 'IGUAL'
  const parte = colunas.length ? Number(viagem.totalGrupo ?? 0) / colunas.length : 0

  return (
    <div className="grupo-dinheiro">
      <section className="grupo-viagem" aria-label="Viagem do grupo">
        <div>
          <p>
            {viagem.destino}, {formatGroupTripDate(viagem.dataPrevista)}
          </p>
          <strong>{total.principal}</strong>
          <p>
            {total.secundario ? <span>{total.secundario}</span> : 'é o plano de vocês'}
            {viagem.dataPrevista ? `. ${falarFalta(diasPraIr(viagem.dataPrevista))}` : ''}
          </p>
        </div>
        {isAdmin && onEditTrip ? (
          <button type="button" className="btn-heroi" onClick={onEditTrip}>
            <Pencil size={18} aria-hidden="true" />
            Editar viagem
          </button>
        ) : null}
      </section>

      <div className="duas duas--larga">
        <Quadro
          titulo="O que vocês pretendem gastar"
          texto="Cada um põe o que sabe."
          acao={
            <Button size="sm" leftIcon={<Plus size={18} />} onClick={() => onAddExpense?.()}>
              Adicionar
            </Button>
          }
        >
          {gastos.length ? (
            <ul>
              {gastos.map((d) => {
                const tipo = TRIP_EXPENSE_CATEGORY_MAP[d.categoria]?.label ?? d.categoria
                const nome = d.descricao?.trim() || tipo
                const { principal, secundario } = formatExpenseValues(d, moeda)
                const meu = d.dono.souEu && onEditExpense
                const linha = (
                  <Linha
                    onClick={meu ? () => onEditExpense(d) : undefined}
                    icone={<IconeDoGasto categoria={d.categoria} />}
                    nome={nome}
                    apoio={`${nomeNoGrupo(d.dono)} colocou`}
                    valor={
                      <>
                        {principal}
                        {secundario ? <small className="linha__conversao">{secundario}</small> : null}
                      </>
                    }
                  >
                    {meu ? <span className="sr-only">Editar</span> : null}
                  </Linha>
                )
                return <li key={d.id}>{linha}</li>
              })}
            </ul>
          ) : (
            <p className="vazio-curto">Ninguém colocou nada ainda. Passagem, hotel, passeio: começa por um.</p>
          )}
        </Quadro>
        <div className="vt-coluna">
          <Quadro titulo="Pra cada um dá">
            <SegmentedControl
              fullWidth
              aria-label="Como dividir"
              value={modoDivisao}
              onChange={(modo) => isAdmin && onModoDivisaoChange?.(modo)}
              options={[
                { value: 'PRETENSAO', label: 'Cada um o seu', disabled: !isAdmin },
                { value: 'IGUAL', label: 'Divisão igual', disabled: !isAdmin },
              ]}
            />
            <ul>
              {saldos.map((m) => {
                const nome = nomeNoGrupo(m)
                return (
                  <Linha
                    key={m.usuarioId}
                    as="li"
                    icone={<Avatar name={nome} src={m.urlAvatar} fallback="color" />}
                    nome={nome}
                    apoio={
                      !igual || semCotacao || m.saldoAbs < 0.01
                        ? null
                        : m.tipoSaldo === 'credito'
                          ? `Colocou ${formatCurrency(m.saldoAbs)} a mais que a parte`
                          : `Falta colocar ${formatCurrency(m.saldoAbs)}`
                    }
                    valor={semCotacao ? 'Cotação indisponível' : formatCurrency(igual ? parte : m.saldo)}
                  />
                )
              })}
            </ul>
            {isAdmin ? null : <p className="ds-dica">Quem cuida do grupo escolhe como dividir.</p>}
          </Quadro>
          {grupoId ? <GroupTransporte key={`${viagem.destino}|${viagem.dataPrevista}`} grupoId={grupoId} /> : null}
        </div>
      </div>
    </div>
  )
}
