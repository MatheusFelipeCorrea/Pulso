import { Link } from 'react-router-dom'
import { BellPlus, Check, PiggyBank } from 'lucide-react'
import { Linha } from '@/components/tela/Linha.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { resumoDaAcao, ROTULO_STATUS } from '@/utils/chatbotUtils.js'
import { Situacao } from './Situacao.jsx'

const DESTINO = {
  APORTE: { to: '/goals', rotulo: 'Ver metas' },
  LEMBRETE: { to: '/calendar', rotulo: 'Ver calendário' },
}

/** Guardar numa meta ou criar lembrete: só acontece depois do "Confirmar". */
export function ActionPreviewCard({ mensagem, ocupado, onConfirmar, onDescartar }) {
  const acao = mensagem.metadados?.acao
  if (!acao) return null
  const guardar = acao.tipo === 'APORTE'
  const destino = acao.status === 'CONFIRMADA' ? DESTINO[acao.tipo] : null

  return (
    <div className="chat-cartao" role="group" aria-label="Ação sugerida">
      <Linha
        icone={
          <Tile cor={guardar ? 'verde' : 'azul'}>{guardar ? <PiggyBank size={19} /> : <BellPlus size={19} />}</Tile>
        }
        nome={resumoDaAcao(acao, formatCurrency)}
        apoio={<Situacao status={acao.status}>{ROTULO_STATUS[acao.status] ?? acao.status}</Situacao>}
      />
      {acao.status === 'PENDENTE' ? (
        <div className="chat-cartao__acoes">
          <Button leftIcon={<Check size={18} />} onClick={() => onConfirmar(mensagem)} loading={ocupado}>
            Confirmar
          </Button>
          <Button variant="outline" onClick={() => onDescartar(mensagem)} disabled={ocupado}>
            Cancelar
          </Button>
        </div>
      ) : null}
      {destino ? (
        <Link className="link-tela" to={destino.to}>
          {destino.rotulo}
        </Link>
      ) : null}
    </div>
  )
}
