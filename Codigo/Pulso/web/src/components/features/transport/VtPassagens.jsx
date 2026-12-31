import { Bus } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { EscolherMes } from '@/components/tela/EscolherMes.jsx'
import { Onibus } from '@/components/illustrations/desenhos/Onibus.jsx'

const NO_DESENHO = 60

/** Quantas passagens o saldo ainda paga. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function contarPassagens(saldo) {
  const valor = Number(saldo?.valorPadraoPassagem ?? 0)
  const resto = Number(saldo?.saldoRestante ?? 0)
  return {
    valor,
    resto,
    sobram: valor > 0 ? Math.max(0, Math.floor((resto + 0.001) / valor)) : null,
    usadas: Number(saldo?.passagensUsadas ?? 0),
  }
}

const passagens = (n) => `${n} ${n === 1 ? 'passagem' : 'passagens'}`

export function VtPassagens({ saldo, periodo, onChangePeriodo, loading }) {
  const { valor, resto, sobram, usadas } = contarPassagens(saldo)
  const total = usadas + (sobram ?? 0)
  const negativo = resto < 0
  const cabem = Math.min(total, NO_DESENHO)
  return (
    <section className="heroi vt-passagens" aria-label="Seu saldo" aria-busy={loading || undefined}>
      <div className="vt-passagens__texto">
        <EscolherMes periodo={periodo} onChange={onChangePeriodo} />
        <p className="heroi__rotulo">{negativo ? 'Passou da recarga' : 'Ainda dá pra'}</p>
        {loading && !saldo ? (
          <Skeleton width={240} height={56} />
        ) : (
          <p className="heroi__valor">
            {negativo || sobram === null ? formatCurrency(Math.abs(resto)) : passagens(sobram)}
          </p>
        )}
        <p className="heroi__apoio">
          {negativo
            ? 'Você usou e vendeu mais do que recebeu nesse mês.'
            : sobram === null
              ? 'Diz quanto custa a passagem em Configurações que eu conto pra você.'
              : `${formatCurrency(resto)} no cartão, ${formatCurrency(valor)} cada`}
        </p>
      </div>
      <Onibus className="vt-passagens__onibus" />
      {total ? (
        <div className="vt-passagens__cartela">
          <div aria-hidden="true">
            {Array.from({ length: cabem }, (_, i) => (
              <i key={i} data-usada={i < usadas || undefined}>
                <Bus size={15} />
              </i>
            ))}
          </div>
          <p>
            {passagens(usadas)} {usadas === 1 ? 'usada' : 'usadas'}
            {total > NO_DESENHO ? `, o desenho mostra as primeiras ${NO_DESENHO}` : ''}
          </p>
        </div>
      ) : null}
    </section>
  )
}
