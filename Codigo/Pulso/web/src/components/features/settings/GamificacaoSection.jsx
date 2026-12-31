import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gamepad2, Medal, Trophy } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { useToast } from '@/design-system/components'
import { GamificationToggle } from '@/components/features/gamification/GamificationToggle.jsx'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as gamificationService from '@/services/gamificationService.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'
import { Espera, Grupo, Linha } from './ui.jsx'

export function GamificacaoSection() {
  const toast = useToast()
  const buscar = useCallback(async () => {
    const [modulo, preferencias] = await Promise.all([
      gamificationService.obterPreferencias(),
      perfilService.obterPreferenciasUsuario(),
    ])
    return { ativa: modulo.ativa, participaRanking: preferencias.participaRanking }
  }, [])
  const { dados, setDados, erro, carregar } = useCarregar(buscar, 'Não consegui abrir o jogo.')
  const [salvando, setSalvando] = useState(false)

  if (!dados) return <Espera erro={erro} onRetry={carregar} />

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
    <>
      <Grupo titulo="Jogar">
        <Linha
          icone={Gamepad2}
          cor="laranja"
          titulo="Sequência, elos e conquistas"
          descricao="Desligar não apaga o que você ganhou. Só a sequência recomeça."
        >
          <GamificationToggle
            ativa={dados.ativa}
            disabled={salvando}
            onChange={(ativa) => salvar(() => gamificationService.atualizarPreferencias({ ativa }), { ativa })}
          />
        </Linha>
      </Grupo>
      <Grupo titulo="Ranking">
        <Linha
          icone={Medal}
          cor="roxo"
          titulo="Aparecer no ranking"
          descricao={
            dados.ativa
              ? 'Os outros veem seu primeiro nome, a letra do sobrenome, o XP e o elo.'
              : 'Com o jogo desligado você já tá fora do ranking.'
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
        <Link to="/achievements" className="link-tela">
          <Trophy size={18} aria-hidden /> Ver minhas conquistas
        </Link>
      ) : null}
    </>
  )
}
