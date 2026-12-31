import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, ChartPie, CircleCheck, Flag, Lightbulb } from 'lucide-react'
import { mascararFrase } from '@/design-system/utils/valoresOcultos.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { LINK_TIPO_SUGESTAO, ROTULO_TIPO_SUGESTAO } from '@/utils/insightUtils.js'
import { ApplySuggestionModal } from './ApplySuggestionModal.jsx'

const TIPOS = {
  ORCAMENTO: { Icone: ChartPie, cor: 'laranja' },
  META: { Icone: Flag, cor: 'azul' },
  LEMBRETE: { Icone: CalendarClock, cor: 'rosa' },
  GERAL: { Icone: Lightbulb, cor: 'ambar' },
}

/**
 * Sugestões do mês. As que têm ação abrem a confirmação antes de criar qualquer coisa.
 * Em mês que já passou a lista é só leitura.
 */
export function InsightsSugestoes({
  sugestoes = [],
  somenteLeitura,
  desabilitada,
  processando,
  onAplicar,
  onDispensar,
}) {
  const [alvo, setAlvo] = useState(null)
  const [erro, setErro] = useState(null)
  if (!sugestoes.length) return null

  const fechar = () => {
    setAlvo(null)
    setErro(null)
  }
  const confirmar = async (sugestao) => {
    if (desabilitada || somenteLeitura) return
    setErro(null)
    const resultado = await onAplicar(sugestao)
    if (resultado?.ok) fechar()
    else setErro(resultado?.erro ?? 'Não consegui aplicar essa sugestão.')
  }
  const bloqueada = desabilitada || processando != null

  return (
    <section aria-labelledby="ins-sugestoes">
      <h2 id="ins-sugestoes" className="titulo-parte">
        O que dá pra fazer agora
      </h2>
      <ul className="ins-sugestoes">
        {sugestoes.map((s) => {
          const { Icone, cor } = TIPOS[s.tipo] ?? TIPOS.GERAL
          const pendente = s.status === 'PENDENTE'
          return (
            <li key={s.chave} className="ds-card">
              <header>
                <Tile cor={cor}>
                  <Icone size={20} />
                </Tile>
                {ROTULO_TIPO_SUGESTAO[s.tipo] ?? 'Dica'}
                {pendente ? null : (
                  <span className="ins-sugestao__feita">
                    {s.status === 'APLICADA' ? <CircleCheck size={17} aria-hidden="true" /> : null}
                    {s.status === 'APLICADA' ? 'Aplicada' : 'Dispensada'}
                  </span>
                )}
              </header>
              <h3>{mascararFrase(s.titulo)}</h3>
              <p>{mascararFrase(s.texto)}</p>
              {s.economiaMensal > 0 ? (
                <p className="ins-sugestao__ganho">Pode liberar uns {formatCurrency(s.economiaMensal)} por mês</p>
              ) : null}
              {s.status === 'APLICADA' && LINK_TIPO_SUGESTAO[s.tipo] ? (
                <Link className="link-tela" to={LINK_TIPO_SUGESTAO[s.tipo]}>
                  Ver onde foi criada
                </Link>
              ) : null}
              {pendente && s.acao && !somenteLeitura ? (
                <footer>
                  <Button size="sm" onClick={() => setAlvo(s)} disabled={bloqueada}>
                    Aplicar sugestão
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onDispensar(s)} disabled={bloqueada}>
                    Dispensar
                  </Button>
                </footer>
              ) : null}
            </li>
          )
        })}
      </ul>
      <ApplySuggestionModal
        sugestao={alvo}
        loading={processando != null && processando === alvo?.chave}
        disabled={desabilitada || somenteLeitura}
        erro={erro}
        onConfirm={confirmar}
        onClose={fechar}
      />
    </section>
  )
}
