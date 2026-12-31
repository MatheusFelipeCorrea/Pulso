import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { ROTULO_VEREDITO } from '@/utils/chatbotUtils.js'

const ICONE = { CABE: CircleCheck, NAO_CABE: CircleX }
const percentual = (valor) => (valor == null ? 'Não sei' : `${String(valor).replace('.', ',')}%`)

/** Simulação de compra: a conta é do servidor (RN-185), aqui só aparece. */
export function SimulationCard({ simulacao }) {
  if (!simulacao) return null
  const Icone = ICONE[simulacao.veredito] ?? TriangleAlert
  const linhas = [
    [
      'Compra',
      simulacao.parcelas > 1
        ? `${simulacao.parcelas}x de ${formatCurrency(simulacao.parcela)}`
        : `À vista, ${formatCurrency(simulacao.valor)}`,
    ],
    ['Total', formatCurrency(simulacao.total)],
    simulacao.jurosTotal > 0 && ['Juros', formatCurrency(simulacao.jurosTotal)],
    ['Sobra por mês', formatCurrency(simulacao.sobraMensal)],
    ['Leva da sobra', percentual(simulacao.percentualDaSobra)],
    ['Leva da renda', percentual(simulacao.comprometimento)],
  ].filter(Boolean)

  return (
    <div className="chat-cartao" role="group" aria-label="Simulação de compra">
      <p className="chat-veredito" data-veredito={simulacao.veredito}>
        <Icone size={22} aria-hidden="true" />
        {ROTULO_VEREDITO[simulacao.veredito] ?? 'Simulação'}
      </p>
      {simulacao.veredito === 'SEM_BASE' ? null : (
        <dl className="chat-numeros">
          {linhas.map(([nome, valor]) => (
            <div key={nome}>
              <dt>{nome}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
