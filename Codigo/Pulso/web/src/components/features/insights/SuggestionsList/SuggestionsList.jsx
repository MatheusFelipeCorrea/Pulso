import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Lightbulb } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from '../InsightCard.jsx'
import { ApplySuggestionModal } from '../ApplySuggestionModal.jsx'
import { LINK_TIPO_SUGESTAO, ROTULO_TIPO_SUGESTAO } from '@/utils/insightUtils.js'

function Sugestao({ sugestao, somenteLeitura, bloqueada, onAplicar, onDispensar }) {
  const pendente = sugestao.status === 'PENDENTE'
  const podeAgir = pendente && sugestao.acao && !somenteLeitura
  return (
    <li className={`insights-suggestion${pendente ? '' : ' insights-suggestion--done'}`}>
      <div className="insights-suggestion__main">
        <div className="insights-suggestion__top">
          <span className="insights-chip">{ROTULO_TIPO_SUGESTAO[sugestao.tipo] ?? 'Dica'}</span>
          {sugestao.status === 'APLICADA' ? (
            <span className="insights-suggestion__status insights-suggestion__status--ok">
              <CheckCircle2 size={14} aria-hidden /> Aplicada
            </span>
          ) : null}
          {sugestao.status === 'DISPENSADA' ? <span className="insights-suggestion__status">Dispensada</span> : null}
        </div>
        <h3 className="insights-suggestion__title">{sugestao.titulo}</h3>
        <p className="insights-text">{sugestao.texto}</p>
        {sugestao.economiaMensal > 0 ? (
          <p className="insights-suggestion__saving">
            Pode liberar cerca de {formatCurrency(sugestao.economiaMensal)} por mês.
          </p>
        ) : null}
        {sugestao.status === 'APLICADA' && LINK_TIPO_SUGESTAO[sugestao.tipo] ? (
          <Link className="insights-link" to={LINK_TIPO_SUGESTAO[sugestao.tipo]}>
            Ver onde foi criada
          </Link>
        ) : null}
      </div>
      {podeAgir ? (
        <div className="insights-suggestion__actions">
          <Button size="sm" onClick={() => onAplicar(sugestao)} disabled={bloqueada}>
            Aplicar sugestão
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onDispensar(sugestao)} disabled={bloqueada}>
            Dispensar
          </Button>
        </div>
      ) : null}
    </li>
  )
}

/**
 * Sugestões do mês. As que têm ação mostram "Aplicar sugestão" (abre a confirmação) e "Dispensar".
 * Em meses passados a lista é só leitura.
 */
export function SuggestionsList({
  sugestoes = [],
  somenteLeitura = false,
  desabilitada = false,
  processando = null,
  onAplicar,
  onDispensar,
}) {
  const [alvo, setAlvo] = useState(null)
  const [erro, setErro] = useState(null)

  const fechar = () => {
    setAlvo(null)
    setErro(null)
  }

  const confirmar = async (sugestao) => {
    if (desabilitada || somenteLeitura) return
    setErro(null)
    const resultado = await onAplicar(sugestao)
    if (resultado?.ok) fechar()
    else setErro(resultado?.erro ?? 'Não foi possível aplicar a sugestão.')
  }

  return (
    <InsightCard
      title="Sugestões"
      subtitle="Ações para os gastos que mais pesaram neste mês"
      icon={<Lightbulb size={18} />}
      tone="primary"
      className="insights-area--suggestions"
    >
      {sugestoes.length === 0 ? (
        <p className="insights-muted">Sem sugestões para este mês.</p>
      ) : (
        <ul className="insights-suggestions">
          {sugestoes.map((s) => (
            <Sugestao
              key={s.chave}
              sugestao={s}
              somenteLeitura={somenteLeitura}
              bloqueada={desabilitada || processando != null}
              onAplicar={setAlvo}
              onDispensar={(item) => onDispensar(item)}
            />
          ))}
        </ul>
      )}
      <ApplySuggestionModal
        sugestao={alvo}
        loading={processando != null && processando === alvo?.chave}
        disabled={desabilitada || somenteLeitura}
        erro={erro}
        onConfirm={confirmar}
        onClose={fechar}
      />
    </InsightCard>
  )
}
