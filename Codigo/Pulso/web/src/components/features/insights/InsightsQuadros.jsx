import { useId } from 'react'
import { CircleAlert, CircleCheck, Flag, Repeat, Store } from 'lucide-react'
import { mascararFrase } from '@/design-system/utils/valoresOcultos.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { BarrasDeitadas, Colunas, Traco } from '@/components/tela/Graficos.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'
import {
  diaMes,
  faixaDoScore,
  nomeDoMes,
  percentualDaRenda,
  rendaDoPainel,
  rotuloMes,
  textoPercentual,
} from '@/utils/insightUtils.js'

const reais = (v) => formatCurrency(Number(v))
const meses = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`

function Quadro({ titulo, texto, acao, children, className = '' }) {
  const id = useId()
  return (
    <section className={`ds-card quadro ${className}`} aria-labelledby={id}>
      <header className="quadro__topo">
        <div>
          <h2 id={id}>{titulo}</h2>
          {texto ? <p>{texto}</p> : null}
        </div>
        {acao}
      </header>
      {children}
    </section>
  )
}

/** Nota do mês, o que pesa nela e como andou nos últimos 30 dias. */
export function InsightsNota({ score, pontos = [] }) {
  if (!score) return null
  const nota = Math.max(0, Math.min(100, Number(score.score) || 0))
  const { rotulo, cor } = faixaDoScore(nota)
  return (
    <Quadro
      titulo="Saúde financeira"
      acao={
        <span className="ins-nota" style={{ '--cor': cor }}>
          <strong>{nota}</strong>
          <span className="sr-only"> de 100, </span>
          {score.label || rotulo}
        </span>
      }
    >
      <p className="ins-texto">{mascararFrase(score.comentario || score.mensagem)}</p>
      <ul>
        {(score.checklist ?? []).map((item) => (
          <li key={item.id} className="ins-item">
            <Tile cor={item.ok ? 'verde' : 'vermelho'} tamanho={34}>
              {item.ok ? <CircleCheck size={18} /> : <CircleAlert size={18} />}
            </Tile>
            <span>
              <span className="sr-only">{item.ok ? 'Tudo certo: ' : 'Falta: '}</span>
              {mascararFrase(item.texto)}
            </span>
          </li>
        ))}
      </ul>
      {pontos.length > 1 ? (
        <Traco
          rotulo="Nota nos últimos 30 dias"
          cor={cor}
          altura={84}
          minimo={0}
          maximo={100}
          pontos={pontos.map((p) => ({ id: p.data, valor: p.score, fala: `${diaMes(p.data)}: nota ${p.score}` }))}
        />
      ) : (
        <p className="ds-dica">Com alguns dias de uso, aqui aparece como a nota andou.</p>
      )}
    </Quadro>
  )
}

const falarDias = (n) => (n > 1 ? `Faltam ${n} dias.` : n === 1 ? 'Falta 1 dia.' : 'Hoje é o último dia.')

const CONFIANCA = {
  alta: 'Já passou da metade do mês, então dá pra confiar.',
  media: 'O mês ainda tá no começo, pode mudar.',
  baixa: 'Tem poucos dias anotados, pode mudar bastante.',
}

/** Como o mês corrente deve fechar, no ritmo dos gastos. */
export function InsightsPrevisao({ previsao }) {
  if (!previsao) return null
  const resultado = Number(previsao.resultadoPrevisto)
  const barras = [
    { id: 'hoje', nome: 'Gastou até hoje', valor: Number(previsao.despesasAteHoje), cor: 'var(--ds-mod-roxo-solid)' },
    {
      id: 'prev',
      nome: 'Deve gastar no mês',
      valor: Number(previsao.despesasPrevistas),
      cor: 'var(--ds-mod-rosa-solid)',
    },
    {
      id: 'rec',
      nome: 'Deve entrar no mês',
      valor: Number(previsao.receitasPrevistas),
      cor: 'var(--ds-mod-verde-solid)',
    },
  ]
  return (
    <Quadro
      titulo="Como o mês deve fechar"
      texto={`${falarDias(previsao.diasRestantes)} ${CONFIANCA[previsao.confianca] ?? ''}`}
    >
      <p className={`ins-previsao${resultado < 0 ? ' ins-previsao--falta' : ''}`}>
        {resultado < 0 ? 'Devem faltar' : 'Devem sobrar'}
        <strong>{reais(Math.abs(resultado))}</strong>
      </p>
      <BarrasDeitadas rotulo="Previsão do mês" itens={barras.map((b) => ({ ...b, texto: reais(b.valor) }))} />
      <p className="ds-dica">
        Seu saldo deve terminar em {reais(previsao.saldoPrevistoFimMes)}.
        {previsao.assinaturasPendentes > 0
          ? ` Já contei ${reais(previsao.assinaturasPendentes)} de assinaturas que ainda vão cair.`
          : ''}
      </p>
    </Quadro>
  )
}

/** Alertas e gastos fora do costume, do mais sério para o mais leve. */
export function InsightsAtencao({ alertas = [], anomalias = [] }) {
  const itens = [
    ...alertas.map((a) => ({ texto: a.texto, grave: a.severidade === 'alta' })),
    ...anomalias.map((a) => ({ texto: a.texto })),
  ].sort((a, b) => Number(Boolean(b.grave)) - Number(Boolean(a.grave)))
  return (
    <Quadro titulo="Fica de olho" texto={itens.length ? 'O que saiu do seu costume ou tá perto do limite' : null}>
      {itens.length ? (
        <ul className="ins-atencao">
          {itens.map(({ texto, grave }) => (
            <li key={texto} className="ins-item">
              <Tile cor={grave ? 'vermelho' : 'ambar'} tamanho={34}>
                <CircleAlert size={18} />
              </Tile>
              <span>{mascararFrase(texto)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vazio-curto">Nada fora do lugar por enquanto.</p>
      )}
    </Quadro>
  )
}

/** Quanto da renda foi em cada categoria, e quanto isso foge da média da pessoa. */
export function InsightsCategorias({ painel }) {
  const renda = rendaDoPainel(painel)
  const categorias = (painel.categorias ?? []).filter((c) => c.atual > 0)
  const despesas = Number(painel.resumo?.despesas) || 0
  const resto = Math.round((despesas - categorias.reduce((s, c) => s + Number(c.atual), 0)) * 100) / 100
  const daRenda = (v, pronto) => {
    const parte = pronto ?? percentualDaRenda(v, renda.valor)
    return parte == null ? null : `${textoPercentual(parte)} da renda`
  }
  const media = (c) => {
    if (c.variacaoMedia == null) return 'antes não tinha'
    const n = Math.round(c.variacaoMedia)
    if (Math.abs(n) < 5) return 'perto da sua média'
    return `${Math.abs(n)}% ${n > 0 ? 'acima' : 'abaixo'} da sua média`
  }
  return (
    <Quadro titulo="Pra onde foi" texto="Comparado com a média dos seus 3 meses anteriores">
      {categorias.length ? (
        <BarrasDeitadas
          rotulo="Gastos por categoria"
          itens={[
            ...categorias.map((c) => ({
              id: c.categoriaId ?? c.nome,
              nome: c.nome,
              valor: Number(c.atual),
              texto: reais(c.atual),
              cor: c.cor ?? (c.variacaoMedia >= 15 ? 'var(--ds-mod-laranja-solid)' : 'var(--ds-mod-roxo-solid)'),
              apoio: [daRenda(c.atual, c.percentualDaRenda), media(c)].filter(Boolean).join(', '),
              icone: c.icone ? <Tile cor={c.cor}>{resolveBadgeIcon(c.icone, { size: 18 })}</Tile> : null,
            })),
            ...(resto > 1
              ? [
                  {
                    id: 'resto',
                    nome: 'O resto',
                    valor: resto,
                    texto: reais(resto),
                    cor: 'var(--ds-mod-cinza-solid)',
                    apoio: daRenda(resto),
                  },
                ]
              : []),
          ]}
        />
      ) : (
        <p className="vazio-curto">Nenhum gasto com categoria nesse mês.</p>
      )}
    </Quadro>
  )
}

/** Lugares e carteiras que mais puxaram gasto. */
export function InsightsDestinos({ estabelecimentos = [], destinos = [] }) {
  const lugares = estabelecimentos.filter((e) => e.total > 0).slice(0, 5)
  const recursos = destinos.filter((d) => d.valor > 0)
  if (!lugares.length && !recursos.length) return null
  return (
    <Quadro titulo="Onde você mais gastou">
      {lugares.length ? (
        <ul>
          {lugares.map((e) => (
            <Linha
              key={e.nome}
              as="li"
              icone={
                <Tile cor="laranja">
                  <Store size={18} />
                </Tile>
              }
              nome={e.nome}
              apoio={[
                `${e.vezes} ${e.vezes === 1 ? 'vez' : 'vezes'}`,
                e.categoria,
                e.percentualDaRenda != null ? `${textoPercentual(e.percentualDaRenda)} da renda` : null,
              ]
                .filter(Boolean)
                .join(', ')}
              valor={reais(e.total)}
            />
          ))}
        </ul>
      ) : null}
      {recursos.length ? (
        <div className="ins-carteiras">
          <h3>Saiu de</h3>
          <BarrasDeitadas
            rotulo="De qual carteira saiu"
            itens={recursos.map((r) => {
              const { label, cor } = getResourceConfig(r.recurso)
              return {
                id: r.recurso,
                nome: label,
                valor: r.valor,
                texto: reais(r.valor),
                apoio: textoPercentual(r.percentual),
                cor: `var(--ds-mod-${cor}-solid)`,
              }
            })}
          />
        </div>
      ) : null}
    </Quadro>
  )
}

export function InsightsAssinaturas({ assinaturas, painel }) {
  const itens = assinaturas?.itens ?? []
  const total = Number(assinaturas?.totalMensal ?? 0)
  const parte = percentualDaRenda(total, rendaDoPainel(painel).valor)
  return (
    <Quadro
      titulo="O que se repete"
      texto={
        itens.length ? `${reais(total)} por mês${parte != null ? `, ${textoPercentual(parte)} da renda` : ''}` : null
      }
    >
      {itens.length ? (
        <ul className="ins-rola" tabIndex={0} aria-label={`${itens.length} assinaturas e contas que se repetem`}>
          {itens.map((a) => (
            <Linha
              key={a.chave}
              as="li"
              icone={
                <Tile cor="indigo">
                  <Repeat size={18} />
                </Tile>
              }
              nome={a.nome}
              apoio={`Todo dia ${a.diaCobranca}${a.custoAnual ? `, ${reais(a.custoAnual)} por ano` : ''}`}
              valor={reais(a.valorMedio)}
            />
          ))}
        </ul>
      ) : (
        <p className="vazio-curto">Não achei nada que se repete todo mês.</p>
      )}
    </Quadro>
  )
}

export function InsightsMeses({ serie = [], mes }) {
  const ultimos = serie.slice(-6)
  if (!ultimos.some((m) => m.receitas > 0 || m.despesas > 0)) return null
  return (
    <Quadro titulo="Últimos meses">
      <Colunas
        rotulo="Entrou e saiu nos últimos meses"
        inicial={ultimos.findIndex((m) => m.mes === mes)}
        itens={ultimos.map((m) => ({
          id: m.mes,
          nome: nomeDoMes(m.mes).slice(0, 3),
          fala: `${rotuloMes(m.mes)}: entrou ${reais(m.receitas)}, saiu ${reais(m.despesas)}`,
          fraca: m.mes !== mes,
          barras: [
            { valor: Number(m.receitas), cor: 'var(--ds-mod-verde-solid)' },
            { valor: Number(m.despesas), cor: 'var(--ds-mod-rosa-solid)' },
          ],
        }))}
      />
    </Quadro>
  )
}

/** O que as sugestões fariam pelas metas. */
export function InsightsMetas({ impacto }) {
  if (!impacto?.metas?.length) return null
  return (
    <Quadro
      titulo="Suas metas chegam antes"
      texto={`Se você guardar ${reais(impacto.economiaMensal)} por mês com as sugestões`}
    >
      <ul>
        {impacto.metas.map((m) => (
          <Linha
            key={m.metaId}
            as="li"
            icone={
              <Tile cor="azul">
                <Flag size={18} />
              </Tile>
            }
            nome={m.nome}
            apoio={
              m.mesesNoRitmo == null
                ? `Sem guardar nada ultimamente. Assim levaria ${meses(m.mesesComEconomia)}, faltam ${reais(m.restante)}`
                : `De ${meses(m.mesesNoRitmo)} pra ${meses(m.mesesComEconomia)}, faltam ${reais(m.restante)}`
            }
            valor={m.mesesAntecipados > 0 ? `${meses(m.mesesAntecipados)} antes` : null}
            tom="entrou"
          />
        ))}
      </ul>
    </Quadro>
  )
}

const CENARIOS = {
  otimista: { dica: 'Entrando 5% a mais e gastando 10% a menos', cor: 'verde' },
  atual: { dica: 'Do jeito que tá, pela sua média', cor: 'roxo' },
  pessimista: { dica: 'Entrando 5% a menos e gastando 10% a mais', cor: 'rosa' },
}

/** Saldo em 3, 6 e 12 meses em três cenários. */
export function InsightsProjecoes({ projecoes }) {
  if (!projecoes?.cenarios?.length) return null
  const { cenarios, base, diasAteNegativo, saldoInicial } = projecoes
  return (
    <Quadro
      titulo="Se continuar assim"
      texto={`Pela sua média, entram ${reais(base.receitaMedia)} e saem ${reais(base.despesaMedia)} por mês`}
    >
      {diasAteNegativo > 0 ? (
        <p className="ins-negativo">Nesse ritmo, o saldo fica negativo em uns {diasAteNegativo} dias.</p>
      ) : null}
      <div className="ins-cenarios">
        {cenarios.map((c) => {
          const { dica, cor } = CENARIOS[c.id] ?? CENARIOS.atual
          return (
            <article key={c.id} aria-label={`Cenário ${c.rotulo}`}>
              <h3>{c.rotulo}</h3>
              <p>{dica}</p>
              <Traco
                rotulo={`Saldo no cenário ${c.rotulo}`}
                cor={`var(--ds-mod-${cor})`}
                altura={90}
                pontos={[
                  { id: 'hoje', valor: Number(saldoInicial) || 0, fala: `Hoje: ${reais(saldoInicial)}` },
                  ...c.horizontes.map((h) => ({
                    id: h.meses,
                    valor: Number(h.saldo) || 0,
                    fala: `Em ${meses(h.meses)}: ${reais(h.saldo)}`,
                  })),
                ]}
              />
              <p>
                {c.saldoMensal < 0 ? 'Faltam' : 'Sobram'} <b>{reais(Math.abs(c.saldoMensal))}</b> por mês
              </p>
            </article>
          )
        })}
      </div>
    </Quadro>
  )
}
