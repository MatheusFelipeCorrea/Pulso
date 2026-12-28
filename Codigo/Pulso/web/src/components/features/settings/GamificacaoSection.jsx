import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gamepad2, Medal, Trophy } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Spinner, useToast } from '@/design-system/components'
import { GamificationToggle } from '@/components/features/gamification/GamificationToggle.jsx'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as gamificationService from '@/services/gamificationService.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Aviso, Grupo, Linha } from './ui.jsx'

export function GamificacaoSection() {
  const toast = useToast()
  const buscar = useCallback(async () => {
    const [modulo, preferencias] = await Promise.all([
      gamificationService.obterPreferencias(),
      perfilService.obterPreferenciasUsuario(),
    ])
    return { ativa: modulo.ativa, participaRanking: preferencias.participaRanking }
  }, [])
  const { dados, setDados, erro, carregar } = useCarregar(buscar, 'Não foi possível carregar a gamificação.')
  const [salvando, setSalvando] = useState(false)

  if (!dados) return erro ? <Aviso erro={erro} onRetry={carregar} /> : <Spinner />

  const salvar = async (acao, mudanca) => {
    setSalvando(true)
    try {
      await acao()
      setDados((atual) => ({ ...atual, ...mudanca }))
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="cfg-stack">
      <Grupo titulo="Módulo">
        <Linha icone={Gamepad2} titulo="Streak, elos e conquistas" descricao="Desligar não apaga o progresso; só o streak recomeça.">
          <GamificationToggle
            ativa={dados.ativa}
            disabled={salvando}
            onChange={(ativa) => salvar(() => gamificationService.atualizarPreferencias({ ativa }), { ativa })}
          />
        </Linha>
      </Grupo>
      <Grupo titulo="Ranking Brasil">
        <Linha
          icone={Medal}
          titulo="Aparecer no ranking"
          descricao={
            dados.ativa
              ? 'Outras pessoas veem seu primeiro nome, a inicial do sobrenome, o XP e o elo.'
              : 'Com a gamificação desligada você já está fora do ranking.'
          }
        >
          <Toggle
            aria-label="Aparecer no ranking"
            checked={dados.ativa && dados.participaRanking}
            disabled={salvando || !dados.ativa}
            onChange={(participaRanking) =>
              salvar(() => perfilService.atualizarPreferenciasUsuario({ participaRanking }), { participaRanking })
            }
          />
        </Linha>
      </Grupo>
      {dados.ativa ? (
        <Link to="/achievements" className="profile-link cfg-link">
          <Trophy size={16} aria-hidden /> Ver minha gamificação
        </Link>
      ) : null}
    </div>
  )
}
