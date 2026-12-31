import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Medal } from 'lucide-react'
import { Quadro } from '@/components/tela/Tela.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { useRecurso } from '@/hooks/useGamification.js'
import * as gamificationService from '@/services/gamificationService.js'
import { EloEmblem } from './EloEmblem/EloEmblem.jsx'
import { Parte } from './Parte.jsx'

const PERIODOS = [
  { value: 'semana', label: 'Semana' },
  { value: 'geral', label: 'Geral' },
]
const numero = (n) => Number(n).toLocaleString('pt-BR')

function Pessoa({ linha }) {
  return (
    <li className="ranking__pessoa" data-voce={linha.voce || undefined}>
      <span className="ranking__lugar" data-lugar={linha.posicao}>
        {linha.posicao <= 3 ? <Medal size={18} aria-hidden="true" /> : null}
        {linha.posicao}º
      </span>
      <Avatar name={linha.nome} fallback="color" />
      <strong>{linha.voce ? 'Você' : linha.nome}</strong>
      <EloEmblem tier={linha.elo?.tier} divisao={linha.elo?.divisao} size="sm" />
      <span>{numero(linha.xp)} XP</span>
    </li>
  )
}

/** Quem mais ganhou XP. Só entra quem joga, e os outros veem só o primeiro nome e uma letra. */
export function RankingCard() {
  const [periodo, setPeriodo] = useState('semana')
  const carregar = useCallback((opcoes) => gamificationService.obterRanking({ periodo }, opcoes), [periodo])
  const ranking = useRecurso(carregar, 'Não consegui abrir o ranking.', periodo)
  const { dados } = ranking
  const topo = dados?.topo ?? []
  const voce = dados?.voce

  return (
    <Quadro
      titulo="Ranking do Pulso"
      texto={
        dados?.participantes
          ? `${numero(dados.participantes)} ${dados.participantes === 1 ? 'pessoa jogando' : 'pessoas jogando'}`
          : 'Quem mais ganhou XP'
      }
      acao={
        <SegmentedControl aria-label="Período do ranking" options={PERIODOS} value={periodo} onChange={setPeriodo} />
      }
    >
      <Parte recurso={ranking}>
        {topo.length ? (
          <ol
            className="ranking"
            aria-busy={ranking.carregando}
            aria-label={periodo === 'semana' ? 'Ranking da semana' : 'Ranking geral'}
          >
            {topo.map((linha) => (
              <Pessoa key={`${linha.posicao}-${linha.nome}-${linha.xp}`} linha={linha} />
            ))}
          </ol>
        ) : (
          <p className="vazio-curto">
            {periodo === 'semana' ? 'Ninguém ganhou XP essa semana. Sai na frente!' : 'O ranking ainda tá vazio.'}
          </p>
        )}
        {topo.length && dados.participa !== false && voce && !voce.noTopo ? (
          voce.posicao ? (
            <ol className="ranking ranking--fora" aria-label="Seu lugar">
              <Pessoa linha={{ ...voce, nome: 'Você', voce: true }} />
            </ol>
          ) : (
            <p className="vazio-curto">Ganha XP {periodo === 'semana' ? 'essa semana ' : ''}pra entrar no ranking.</p>
          )
        ) : null}
        <p className="ds-dica">
          {dados?.participa === false ? (
            <>
              Você saiu do ranking.{' '}
              <Link className="link-tela" to="/settings/gamificacao">
                Voltar a participar
              </Link>
            </>
          ) : (
            'Os outros veem só seu primeiro nome e uma letra do sobrenome.'
          )}
        </p>
      </Parte>
    </Quadro>
  )
}
