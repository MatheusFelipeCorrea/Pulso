import { useState } from 'react'
import { CalendarDays, Flame, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { BarrasDeitadas, Colunas } from '@/components/tela/Graficos.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import {
  formatDiaMes,
  formatMesEixo,
  formatPercentual,
  linkTransacoesDoPeriodo,
  serieAtravessaAnos,
} from '@/utils/reportUtils.js'

const reais = (v) => formatCurrency(Number(v))

/** Média por dia, dia mais caro e o que mais cresceu. */
export function ReportNumeros({ metricas }) {
  if (!metricas) return null
  const { mediaDiaria, diaMaisCaro, categoriaQueMaisCresceu: cresceu } = metricas
  const numeros = [
    { nome: 'Por dia, em média', valor: reais(mediaDiaria), Icone: CalendarDays, cor: 'roxo' },
    {
      nome: 'Dia mais caro',
      valor: diaMaisCaro ? formatDiaMes(diaMaisCaro.data) : 'Nenhum',
      apoio: diaMaisCaro ? `Saiu ${reais(diaMaisCaro.total)}` : 'Sem gastos no período',
      Icone: Flame,
      cor: 'laranja',
    },
    {
      nome: 'O que mais cresceu',
      valor: cresceu?.categoria?.nome ?? 'Nada',
      apoio: !cresceu
        ? 'Os gastos ficaram iguais ou caíram'
        : `${reais(cresceu.variacaoValor)} a mais${cresceu.variacaoPercentual == null ? ', antes não tinha' : `, ${formatPercentual(cresceu.variacaoPercentual)}`}`,
      Icone: TrendingUp,
      cor: 'rosa',
    },
  ]
  return (
    <ul className="numeros-soltos" aria-label="Três números do período">
      {numeros.map(({ nome, valor, apoio, Icone, cor }) => (
        <li key={nome} className="ds-card">
          <Tile cor={cor} tamanho={46}>
            <Icone size={22} />
          </Tile>
          <span>
            {nome}
            <strong>{valor}</strong>
            {apoio ? <small>{apoio}</small> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function ReportMaioresGastos({ gastos = [], periodo }) {
  return (
    <Quadro
      titulo="Maiores gastos"
      acao={
        gastos.length ? (
          <Link className="link-tela" to={linkTransacoesDoPeriodo(periodo)}>
            Ver todos
          </Link>
        ) : null
      }
    >
      {gastos.length ? (
        <BarrasDeitadas
          rotulo="Maiores gastos do período"
          itens={gastos.map((g) => ({
            id: g.id,
            nome: g.descricao || g.categoria?.nome || 'Sem nome',
            texto: reais(g.valor),
            valor: Number(g.valor),
            cor: g.categoria?.cor ?? 'var(--ds-mod-roxo)',
            apoio: [g.categoria?.nome, formatDiaMes(g.data), getResourceConfig(g.recurso).label]
              .filter(Boolean)
              .join(', '),
            icone: <Tile cor={g.categoria?.cor}>{resolveBadgeIcon(g.categoria?.icone ?? 'Tag', { size: 18 })}</Tile>,
          }))}
        />
      ) : (
        <p className="vazio-curto">Nenhum gasto nesse período.</p>
      )}
    </Quadro>
  )
}

export function ReportRecursos({ recursos = [] }) {
  const usados = recursos.filter((r) => Number(r.valor) > 0).sort((a, b) => Number(b.valor) - Number(a.valor))
  const parados = recursos.filter((r) => !(Number(r.valor) > 0)).map((r) => getResourceConfig(r.recurso).label)
  return (
    <Quadro titulo="De onde saiu">
      {usados.length ? (
        <BarrasDeitadas
          rotulo="Gastos por recurso"
          itens={usados.map((r) => {
            const { label, icon: Icone, cor } = getResourceConfig(r.recurso)
            return {
              id: r.recurso,
              nome: label,
              texto: reais(r.valor),
              valor: Number(r.valor),
              cor: `var(--ds-mod-${cor}-solid)`,
              apoio: `${formatPercentual(r.percentual)} do que saiu`,
              icone: (
                <Tile cor={cor}>
                  <Icone size={18} />
                </Tile>
              ),
            }
          })}
        />
      ) : (
        <p className="vazio-curto">Nenhum gasto nesse período.</p>
      )}
      {usados.length && parados.length ? (
        <p className="ds-dica">Sem gastos em {new Intl.ListFormat('pt-BR').format(parados)}.</p>
      ) : null}
    </Quadro>
  )
}

const MODOS = {
  mes: { nome: 'Por mês', campo: 'saldo', fala: 'sobrou' },
  acumulado: { nome: 'Somando', campo: 'saldoAcumulado', fala: 'acumulou' },
}

export function ReportSaldo({ serie = [], mesesDestaque = [] }) {
  const [modo, setModo] = useState('mes')
  const comAno = serieAtravessaAnos(serie)
  const { campo, fala } = MODOS[modo]
  const itens = serie.map((m) => {
    const valor = Number(m[campo])
    return {
      id: m.mes,
      nome: formatMesEixo(m.mes, comAno).toLowerCase(),
      fala: `${formatMesEixo(m.mes, true)}: ${valor < 0 && modo === 'mes' ? 'faltou' : fala} ${reais(modo === 'mes' ? Math.abs(valor) : valor)}`,
      fraca: mesesDestaque.length > 0 && !mesesDestaque.includes(m.mes),
      barras: [{ valor, cor: valor < 0 ? 'var(--ds-mod-rosa)' : 'var(--ds-mod-verde)' }],
    }
  })
  return (
    <Quadro
      titulo="O que sobrou"
      acao={
        <SegmentedControl
          aria-label="Como ver o saldo"
          value={modo}
          onChange={setModo}
          options={Object.entries(MODOS).map(([value, { nome }]) => ({ value, label: nome }))}
        />
      }
    >
      {itens.some((i) => i.barras[0].valor) ? (
        <Colunas itens={itens} rotulo="Saldo por mês" inicial={itens.findLastIndex((i) => !i.fraca)} />
      ) : (
        <p className="vazio-curto">Nada entrou nem saiu nesse período.</p>
      )}
    </Quadro>
  )
}
