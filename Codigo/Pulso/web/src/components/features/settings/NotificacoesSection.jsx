import { useState } from 'react'
import { BellRing, CalendarClock, HandCoins, PiggyBank, Receipt, Sparkles, Target, Trophy, Users } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { useToast } from '@/design-system/components'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Espera, Grupo, Linha } from './ui.jsx'

const GRUPOS = [
  {
    titulo: 'Dinheiro',
    itens: [
      {
        id: 'orcamento',
        titulo: 'Limites',
        descricao: 'Uma categoria apertou ou passou.',
        icone: PiggyBank,
        cor: 'laranja',
      },
      {
        id: 'lembretes',
        titulo: 'Contas vencendo',
        descricao: 'A data tá chegando.',
        icone: CalendarClock,
        cor: 'azul',
      },
      {
        id: 'transacoes',
        titulo: 'Transações',
        descricao: 'Quando algo entra, sai ou muda de lugar.',
        icone: Receipt,
        cor: 'verde',
      },
      {
        id: 'dividas',
        titulo: 'Dívidas',
        descricao: 'O que você deve e o que te devem.',
        icone: HandCoins,
        cor: 'rosa',
      },
      { id: 'metas', titulo: 'Metas', descricao: 'Quando você chega lá.', icone: Target, cor: 'roxo' },
    ],
  },
  {
    titulo: 'O resto',
    itens: [
      { id: 'grupos', titulo: 'Grupos', descricao: 'O que rola nos seus grupos.', icone: Users, cor: 'ciano' },
      {
        id: 'gamificacao',
        titulo: 'Sequência e conquistas',
        descricao: 'Sequência em risco e conquista nova.',
        icone: Trophy,
        cor: 'laranja',
      },
      {
        id: 'insights',
        titulo: 'Insights e resumo da semana',
        descricao: 'O que eu percebi no seu dinheiro.',
        icone: Sparkles,
        cor: 'indigo',
      },
    ],
  },
]

export function NotificacoesSection() {
  const toast = useToast()
  const { dados, setDados, erro, carregar } = useCarregar(
    perfilService.obterPreferenciasUsuario,
    'Não consegui abrir seus avisos.'
  )
  const [salvando, setSalvando] = useState(false)

  if (!dados) return <Espera erro={erro} onRetry={carregar} />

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
    <>
      <Grupo>
        <Linha icone={BellRing} cor="roxo" titulo="Todos os avisos" descricao={`${ligadas} de ${ids.length} ligados`}>
          <Toggle
            aria-label="Todos os avisos"
            checked={ligadas > 0}
            disabled={salvando}
            onChange={(ligar) => alternar(Object.fromEntries(ids.map((id) => [id, ligar])))}
          />
        </Linha>
      </Grupo>
      {GRUPOS.map((grupo) => (
        <Grupo key={grupo.titulo} titulo={grupo.titulo}>
          {grupo.itens.map(({ id, titulo, descricao, icone, cor }) => (
            <Linha key={id} icone={icone} cor={cor} titulo={titulo} descricao={descricao}>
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
    </>
  )
}
