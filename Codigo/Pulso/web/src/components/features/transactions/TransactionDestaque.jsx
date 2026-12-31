import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { BarrasDoMes } from '@/components/tela/BarrasDoMes.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'

const contar = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

/** O que o número grande quer dizer, conforme o resumo que a API devolveu. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function explicarResumo(resumo, recursoFiltro) {
  const modo = resumo?.modo
  const beneficio = modo === 'beneficio'
  const acumulado = beneficio || modo === 'conta' || modo === 'carteira'
  const entrou = resumo?.receitas?.quantidade ?? 0
  const saiu = resumo?.despesas?.quantidade ?? 0
  const quantidades = {
    entrou: contar(entrou, beneficio ? 'recarga' : 'entrada', beneficio ? 'recargas' : 'entradas'),
    saiu: contar(saiu, beneficio ? 'compra' : 'gasto', beneficio ? 'compras' : 'gastos'),
  }
  if (!acumulado) return { titulo: 'Resultado do período', apoio: 'O que entrou menos o que saiu', ...quantidades }

  const recurso = recursoFiltro ?? resumo.recursoCarteira
  const antes = Number(resumo.saldoInicialPeriodo ?? 0)
  return {
    titulo: recurso ? `Saldo acumulado em ${getResourceConfig(recurso).label}` : 'Saldo acumulado',
    apoio:
      antes > 0.009
        ? `Conta ${formatCurrency(antes)} que já tinha antes`
        : antes < -0.009
          ? `Já vinha ${formatCurrency(Math.abs(antes))} no negativo`
          : 'No fim do período',
    ...quantidades,
  }
}

export function TransactionDestaque({ resumo, recurso, loading, serie, periodo, diaEscolhido, hoje, onDia }) {
  const texto = explicarResumo(resumo, recurso)
  const numeros = [
    { nome: 'Entrou', total: resumo?.receitas?.total, qtd: texto.entrou, Icone: ArrowDownLeft, tom: 'entrou' },
    { nome: 'Saiu', total: resumo?.despesas?.total, qtd: texto.saiu, Icone: ArrowUpRight, tom: 'saiu' },
  ]
  return (
    <section className="heroi tx-destaque" aria-label="Resumo do período" aria-busy={loading}>
      <div className="tx-destaque__numeros">
        <div>
          <p className="heroi__rotulo">{texto.titulo}</p>
          {loading && !resumo ? (
            <Skeleton width={240} height={56} />
          ) : (
            <p className="heroi__valor">{formatCurrency(Number(resumo?.saldo ?? 0))}</p>
          )}
          <p className="heroi__apoio">{texto.apoio}</p>
        </div>
        <div className="heroi__numeros">
          {numeros.map(({ nome, total, qtd, Icone, tom }) => (
            <div key={nome} className="numero">
              <span className={`numero__icone numero__icone--${tom}`} aria-hidden="true">
                <Icone size={19} />
              </span>
              <span>
                <small>{nome}</small>
                <strong>{formatCurrency(Number(total ?? 0))}</strong>
                <small>{qtd}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
      {serie ? (
        <BarrasDoMes
          serie={serie}
          periodo={periodo}
          hoje={hoje}
          resumo="Toque num dia pra ver só ele"
          diaEscolhido={diaEscolhido}
          onDia={onDia}
        />
      ) : null}
    </section>
  )
}
