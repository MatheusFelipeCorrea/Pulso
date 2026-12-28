import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Medal, Users } from 'lucide-react'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { EloEmblem } from './EloEmblem/EloEmblem.jsx'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'
import { useRecurso } from '@/hooks/useGamification.js'
import * as gamificationService from '@/services/gamificationService.js'

const PERIODOS = [
  { valor: 'semana', rotulo: 'Semana' },
  { valor: 'geral', rotulo: 'Geral' },
]

const numero = (n) => Number(n).toLocaleString('pt-BR')
const iniciais = (nome) =>
  String(nome)
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

function Linha({ linha }) {
  return (
    <li className="ach-ranking__linha" data-voce={linha.voce || undefined} data-podio={linha.posicao <= 3 || undefined}>
      <span className="ach-ranking__posicao" data-posicao={linha.posicao}>
        {linha.posicao <= 3 ? <Medal size={16} aria-hidden="true" /> : null}
        <span>{linha.posicao}º</span>
      </span>
      <span className="ach-ranking__avatar" aria-hidden="true">
        {iniciais(linha.nome)}
      </span>
      <span className="ach-ranking__nome">
        {linha.nome}
        {linha.voce && linha.nome !== 'Você' ? <span className="ach-ranking__voce">você</span> : null}
      </span>
      <EloEmblem tier={linha.elo?.tier} divisao={linha.elo?.divisao} size="sm" className="ach-ranking__elo" />
      <span className="ach-ranking__xp">{numero(linha.xp)} XP</span>
    </li>
  )
}

/**
 * Ranking brasileiro do Pulso: topo 10 por XP da semana ou total e a posição do usuário.
 * Só participa quem está com a gamificação ligada; o nome aparece como "Nome I.".
 */
export function RankingCard({ className }) {
  const [periodo, setPeriodo] = useState('semana')
  const carregar = useCallback((opcoes) => gamificationService.obterRanking({ periodo }, opcoes), [periodo])
  const ranking = useRecurso(carregar, 'Não foi possível carregar o ranking.', periodo)
  const dados = ranking.dados
  const topo = dados?.topo ?? []
  const voce = dados?.voce

  return (
    <GamificationBlock
      title="Ranking Brasil"
      subtitle={
        dados?.participantes
          ? `${numero(dados.participantes)} ${dados.participantes === 1 ? 'pessoa' : 'pessoas'} no Pulso`
          : 'Quem mais ganhou XP'
      }
      icon={<Users size={18} />}
      loading={ranking.carregando && !dados}
      error={ranking.erro && !dados ? ranking.erro : null}
      onRetry={() => ranking.recarregar()}
      className={`ach-ranking ${className ?? ''}`}
      actions={
        <SegmentedControl
          size="sm"
          aria-label="Período do ranking"
          options={PERIODOS.map((p) => ({ value: p.valor, label: p.rotulo }))}
          value={periodo}
          onChange={setPeriodo}
        />
      }
      empty={
        dados && !topo.length ? (
          <BlocoVazio icone={<Users size={20} />}>
            {periodo === 'semana'
              ? 'Ninguém ganhou XP esta semana ainda — saia na frente!'
              : 'O ranking ainda está vazio.'}
          </BlocoVazio>
        ) : null
      }
    >
      {topo.length ? (
        <div className="ach-ranking__corpo" aria-busy={ranking.carregando}>
          <ol className="ach-ranking__lista" aria-label={`Ranking ${periodo === 'semana' ? 'da semana' : 'geral'}`}>
            {topo.map((linha) => (
              <Linha key={`${linha.posicao}-${linha.nome}-${linha.xp}`} linha={linha} />
            ))}
          </ol>
          {dados.participa !== false && voce && !voce.noTopo ? (
            <div className="ach-ranking__voce-fora">
              {voce.posicao ? (
                <ol className="ach-ranking__lista" aria-label="Sua posição">
                  <Linha linha={{ ...voce, nome: 'Você', voce: true }} />
                </ol>
              ) : (
                <p>
                  {periodo === 'semana'
                    ? 'Ganhe XP esta semana para entrar no ranking.'
                    : 'Ganhe XP para entrar no ranking.'}
                </p>
              )}
            </div>
          ) : null}
          {topo.length < 5 ? (
            <div className="ach-ranking__convite">
              <Users size={18} aria-hidden="true" />
              <p>O ranking ainda está começando — chame amigos para o Pulso e dispute o topo.</p>
            </div>
          ) : null}
          {dados.participa === false ? (
            <p className="ach-ranking__nota">
              Você saiu do ranking. <Link to="/settings/gamificacao">Voltar a participar</Link>
            </p>
          ) : null}
          <p className="ach-ranking__nota">Só participa quem usa a gamificação · mostramos nome e inicial</p>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
