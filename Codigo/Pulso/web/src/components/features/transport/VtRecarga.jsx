import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import { calcularResetVt } from '@/utils/transportUtils.js'

/** Para onde foi a recarga e quando vem a próxima. */
export function VtRecarga({ saldo, periodo }) {
  const reset = saldo?.proximaRecarga ?? calcularResetVt(periodo)
  const recebido = Number(saldo?.recebido ?? 0)
  const partes = [
    { nome: 'Usou', valor: Number(saldo?.usado ?? 0), cor: 'azul' },
    { nome: 'Vendeu', valor: Number(saldo?.vendidoNominal ?? 0), cor: 'verde' },
    { nome: 'Sobrou', valor: Math.max(0, Number(saldo?.saldoRestante ?? 0)), cor: 'ciano' },
  ]
  const maior = Math.max(1, recebido, ...partes.map((p) => p.valor))
  return (
    <Quadro
      titulo={reset.status}
      texto={
        reset.isMesAtual === false ? null : `Dia ${format(new Date(reset.dataReset), "d 'de' MMMM", { locale: ptBR })}`
      }
    >
      <p className="vt-recebeu">
        Recebeu no mês
        <strong>{formatCurrency(recebido)}</strong>
      </p>
      <ul className="vt-partes">
        {partes.map(({ nome, valor, cor }) => (
          <li key={nome}>
            <span>
              {nome}
              <b>{formatCurrency(valor)}</b>
            </span>
            <i aria-hidden="true">
              <i style={{ width: `${(valor / maior) * 100}%`, background: `var(--ds-mod-${cor}-solid)` }} />
            </i>
          </li>
        ))}
      </ul>
    </Quadro>
  )
}
