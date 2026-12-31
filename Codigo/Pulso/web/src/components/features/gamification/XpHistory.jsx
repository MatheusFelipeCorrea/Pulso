import { useState } from 'react'
import { Brain, Receipt, Sparkles, Swords, Target, Trophy } from 'lucide-react'
import { Colunas } from '@/components/tela/Graficos.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { formatarDataHora, xpPorDia } from '@/utils/gamification/achievementsView.js'

const ORIGENS = {
  TRANSACAO: [Receipt, 'azul'],
  QUIZ_ACERTO: [Brain, 'roxo'],
  QUIZ_CONCLUIDO: [Brain, 'roxo'],
  QUIZ_PERFEITO: [Brain, 'roxo'],
  META_CONCLUIDA: [Target, 'verde'],
  DESAFIO: [Swords, 'laranja'],
  CONQUISTA: [Trophy, 'rosa'],
}
const DE_INICIO = 5

/** De onde veio o XP dos últimos 7 dias. */
export function XpHistory({ historico }) {
  const [tudo, setTudo] = useState(false)
  const eventos = historico.eventos ?? []
  return (
    <Quadro titulo="De onde veio seu XP" texto={`Na semana, ${historico.totalXp} XP`}>
      {eventos.length ? (
        <>
          <Colunas
            rotulo="XP por dia"
            altura={120}
            itens={xpPorDia(eventos).map((d) => ({
              id: d.dia,
              nome: d.rotulo,
              fala: `${d.rotulo}, ${d.xp} XP`,
              barras: [{ valor: d.xp, cor: 'var(--ds-mod-roxo-solid)' }],
            }))}
          />
          <ul>
            {(tudo ? eventos : eventos.slice(0, DE_INICIO)).map((e) => {
              const [Icone, cor] = ORIGENS[e.origem] ?? [Sparkles, 'roxo']
              return (
                <Linha
                  key={e.id}
                  as="li"
                  icone={
                    <Tile cor={cor}>
                      <Icone size={19} />
                    </Tile>
                  }
                  nome={e.descricao}
                  apoio={formatarDataHora(e.criadoEm)}
                  valor={`+${e.xp} XP`}
                  tom="entrou"
                />
              )
            })}
          </ul>
          {!tudo && eventos.length > DE_INICIO ? (
            <Button variant="secondary" onClick={() => setTudo(true)}>
              Ver mais {eventos.length - DE_INICIO}
            </Button>
          ) : null}
        </>
      ) : (
        <p className="vazio-curto">Nenhum XP essa semana. Que tal o quiz?</p>
      )}
    </Quadro>
  )
}
