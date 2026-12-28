import { useState } from 'react'
import { BellRing, CalendarClock, HandCoins, PiggyBank, Receipt, Sparkles, Target, Trophy, Users } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Spinner, useToast } from '@/design-system/components'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Aviso, Grupo, Linha } from './ui.jsx'

const GRUPOS = [
  {
    titulo: 'Dinheiro',
    itens: [
      { id: 'orcamento', titulo: 'Orçamento', descricao: 'Quando uma categoria está perto do limite ou estoura.', icone: PiggyBank },
      { id: 'lembretes', titulo: 'Lembretes e vencimentos', descricao: 'Contas chegando na data.', icone: CalendarClock },
      { id: 'transacoes', titulo: 'Lançamentos', descricao: 'Receitas, despesas e transferências registradas.', icone: Receipt },
      { id: 'dividas', titulo: 'Dívidas e cobranças', descricao: 'O que você deve e o que te devem.', icone: HandCoins },
      { id: 'metas', titulo: 'Metas', descricao: 'Quando uma meta é atingida.', icone: Target },
    ],
  },
  {
    titulo: 'Pulso',
    itens: [
      { id: 'grupos', titulo: 'Grupos', descricao: 'Novidades dos grupos de que você participa.', icone: Users },
      { id: 'gamificacao', titulo: 'Streak e conquistas', descricao: 'Sequência em risco e conquistas novas.', icone: Trophy },
      { id: 'insights', titulo: 'Insights e resumo semanal', descricao: 'Análises prontas para você.', icone: Sparkles },
    ],
  },
]

export function NotificacoesSection() {
  const toast = useToast()
  const { dados, setDados, erro, carregar } = useCarregar(perfilService.obterPreferenciasUsuario, 'Não foi possível carregar as notificações.')
  const [salvando, setSalvando] = useState(false)

  if (!dados) return erro ? <Aviso erro={erro} onRetry={carregar} /> : <Spinner />

  const alternar = async (notificacoes) => {
    setSalvando(true)
    try {
      setDados(await perfilService.atualizarPreferenciasUsuario({ notificacoes }))
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  const ids = GRUPOS.flatMap((grupo) => grupo.itens.map((item) => item.id))
  const ligadas = ids.filter((id) => dados.notificacoes[id]).length

  return (
    <div className="cfg-stack">
      <Grupo>
        <Linha icone={BellRing} titulo="Todas as notificações" descricao={`${ligadas} de ${ids.length} ligadas`}>
          <Toggle
            aria-label="Todas as notificações"
            checked={ligadas > 0}
            disabled={salvando}
            onChange={(ligar) => alternar(Object.fromEntries(ids.map((id) => [id, ligar])))}
          />
        </Linha>
      </Grupo>
      {GRUPOS.map((grupo) => (
        <Grupo key={grupo.titulo} titulo={grupo.titulo}>
          {grupo.itens.map(({ id, titulo, descricao, icone }) => (
            <Linha key={id} icone={icone} titulo={titulo} descricao={descricao}>
              <Toggle
                aria-label={titulo}
                checked={dados.notificacoes[id]}
                disabled={salvando}
                onChange={(ligada) => alternar({ [id]: ligada })}
              />
            </Linha>
          ))}
        </Grupo>
      ))}
    </div>
  )
}
