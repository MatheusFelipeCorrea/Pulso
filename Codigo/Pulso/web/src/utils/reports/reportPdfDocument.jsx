import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { RECURSO_RELATORIO, formatPercentual } from '@/utils/reportUtils.js'
import { CORES_EXPORTACAO } from './reportChartImages.js'
import { SEM_MOVIMENTO, formatDataBR, formatDataHoraGeracao } from './reportExportFormat.js'
import { pdfTexto, partirPalavraLonga } from './pdfTexto.js'

// Registro global do react-pdf; este documento é o único usuário da lib no app.
Font.registerHyphenationCallback(partirPalavraLonga)

const COR = {
  ...CORES_EXPORTACAO,
  fundo: '#FAFAFB',
  borda: '#E4E4E7',
  titulo: '#18181B',
  roxoClaro: '#F3EEFF',
}

const moeda = (valor) => pdfTexto(formatCurrency(Number(valor ?? 0), 'pt-BR', 'BRL', { sempreVisivel: true }))
const percentual = (valor) => pdfTexto(formatPercentual(valor, { sinal: true }))

const s = StyleSheet.create({
  page: { paddingTop: 36, paddingBottom: 54, paddingHorizontal: 36, fontSize: 10, color: COR.titulo, fontFamily: 'Helvetica' },
  capa: { backgroundColor: COR.primaria, borderRadius: 12, padding: 22, marginBottom: 18, color: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  capaTextos: { flex: 1 },
  logoSelo: { backgroundColor: '#FFFFFF', borderRadius: 8, paddingVertical: 7, paddingHorizontal: 10, marginLeft: 16 },
  logo: { width: 86, height: 26 },
  marca: { fontSize: 22, fontFamily: 'Helvetica-Bold', letterSpacing: 1 },
  capaTitulo: { fontSize: 13, marginTop: 4, opacity: 0.9 },
  capaPeriodo: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginTop: 14 },
  capaMeta: { fontSize: 9, marginTop: 6, opacity: 0.85 },
  secao: { marginBottom: 16 },
  secaoTitulo: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 8, color: COR.primaria },
  linhaCards: { flexDirection: 'row', gap: 10 },
  card: { flex: 1, borderWidth: 1, borderColor: COR.borda, borderRadius: 8, padding: 10, backgroundColor: COR.fundo },
  cardRotulo: { fontSize: 9, color: COR.texto },
  cardValor: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginTop: 4 },
  cardDetalhe: { fontSize: 8, color: COR.texto, marginTop: 4 },
  grafico: { width: '100%', borderWidth: 1, borderColor: COR.borda, borderRadius: 8 },
  tabela: { borderWidth: 1, borderColor: COR.borda, borderRadius: 8 },
  tabelaCab: { flexDirection: 'row', backgroundColor: COR.primaria, color: '#FFFFFF', fontFamily: 'Helvetica-Bold', fontSize: 9, paddingVertical: 6, paddingHorizontal: 8, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  tabelaLinha: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: COR.borda, fontSize: 9 },
  tabelaZebra: { backgroundColor: COR.fundo },
  vazio: { fontSize: 10, color: COR.texto, padding: 12, borderWidth: 1, borderColor: COR.borda, borderRadius: 8, textAlign: 'center' },
  barraFundo: { height: 6, borderRadius: 3, backgroundColor: COR.roxoClaro, marginTop: 4 },
  barra: { height: 6, borderRadius: 3, backgroundColor: COR.primaria },
  rodape: { position: 'absolute', bottom: 24, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', fontSize: 8, color: COR.texto },
  direita: { textAlign: 'right' },
})

function Tabela({ colunas, linhas }) {
  return (
    <View style={s.tabela}>
      <View style={s.tabelaCab}>
        {colunas.map((c) => (
          <Text key={c.titulo} style={[{ flex: c.flex ?? 1 }, c.direita && s.direita]}>
            {c.titulo}
          </Text>
        ))}
      </View>
      {linhas.map((linha, i) => (
        <View key={i} style={[s.tabelaLinha, i % 2 === 1 && s.tabelaZebra]} wrap={false}>
          {colunas.map((c, j) => (
            <Text key={c.titulo} style={[{ flex: c.flex ?? 1 }, c.direita && s.direita]}>
              {pdfTexto(linha[j])}
            </Text>
          ))}
        </View>
      ))}
    </View>
  )
}

function Secao({ titulo, children, podeQuebrar = false }) {
  return (
    <View style={s.secao} wrap={podeQuebrar}>
      {/* `minPresenceAhead` evita título órfão no fim da página em seções que quebram. */}
      <Text style={s.secaoTitulo} minPresenceAhead={48}>
        {titulo}
      </Text>
      {children}
    </View>
  )
}

function Grafico({ titulo, imagem }) {
  if (!imagem) return null
  return (
    <Secao titulo={titulo}>
      <Image style={s.grafico} src={imagem} />
    </Secao>
  )
}

/** O saldo varia em reais (o percentual some quando o anterior é zero ou negativo), como na tela. */
function variacaoDoCard(item, emReais) {
  if (!emReais) return percentual(item?.variacaoPercentual)
  const valor = Number(item?.variacaoValor ?? 0)
  return `${valor >= 0 ? '+' : '-'}${moeda(Math.abs(valor))}`
}

function CardComparativo({ rotulo, item, anterior, cor, variacaoEmReais = false }) {
  return (
    <View style={s.card}>
      <Text style={s.cardRotulo}>{rotulo}</Text>
      <Text style={[s.cardValor, cor && { color: cor }]}>{moeda(item?.atual)}</Text>
      <Text style={s.cardDetalhe}>
        {pdfTexto(`${anterior}: ${moeda(item?.anterior)} (${variacaoDoCard(item, variacaoEmReais)})`)}
      </Text>
    </View>
  )
}

/** Relatório financeiro em A4 (TASK-249). Recebe o resumo da API, os PNGs dos gráficos e a logo (data URL). */
export function ReportPdfDocument({ resumo, usuario, graficos, logo = null, geradoEm = new Date() }) {
  const { periodo, comparativo, metricas } = resumo
  const anterior = periodo?.anterior?.rotulo ?? 'Período anterior'
  const temMovimento = (resumo.serieMensal ?? []).some((m) => Number(m.receitas) > 0 || Number(m.despesas) > 0)
  const recursos = (resumo.gastosPorRecurso ?? []).filter((r) => Number(r.valor) > 0)
  const maiores = resumo.maioresGastos ?? []
  const categorias = resumo.categoriasDisponiveis ?? []
  const saldoAtual = Number(comparativo?.saldo?.atual ?? 0)

  return (
    <Document title={`Pulso · Relatório financeiro · ${pdfTexto(periodo?.rotulo)}`} author="Pulso" creator="Pulso">
      <Page size="A4" style={s.page}>
        <View style={s.capa}>
          <View style={s.capaTextos}>
            {!logo && <Text style={s.marca}>PULSO</Text>}
            <Text style={[s.capaTitulo, logo && { marginTop: 0 }]}>Relatório financeiro</Text>
            <Text style={s.capaPeriodo}>{pdfTexto(periodo?.rotulo)}</Text>
            <Text style={s.capaMeta}>
              {pdfTexto(`${usuario ? `${usuario} · ` : ''}Gerado em ${formatDataHoraGeracao(geradoEm)}`)}
            </Text>
          </View>
          {/* O coração da logo é roxo: no fundo roxo da capa ele some sem o selo branco. */}
          {logo && (
            <View style={s.logoSelo}>
              <Image style={s.logo} src={logo} />
            </View>
          )}
        </View>

        <Secao titulo={`Comparativo com ${pdfTexto(anterior)}`}>
          <View style={s.linhaCards}>
            <CardComparativo rotulo="Receitas" item={comparativo?.receitas} anterior={anterior} cor={COR.receita} />
            <CardComparativo rotulo="Despesas" item={comparativo?.despesas} anterior={anterior} cor={COR.despesa} />
            <CardComparativo
              rotulo="Saldo"
              variacaoEmReais
              item={comparativo?.saldo}
              anterior={anterior}
              cor={saldoAtual < 0 ? COR.despesa : COR.primaria}
            />
          </View>
        </Secao>

        <Secao titulo="Métricas">
          <View style={s.linhaCards}>
            <View style={s.card}>
              <Text style={s.cardRotulo}>Média diária de gastos</Text>
              <Text style={s.cardValor}>{moeda(metricas?.mediaDiaria)}</Text>
            </View>
            <View style={s.card}>
              <Text style={s.cardRotulo}>Dia mais caro</Text>
              <Text style={s.cardValor}>{metricas?.diaMaisCaro ? moeda(metricas.diaMaisCaro.total) : '—'}</Text>
              {metricas?.diaMaisCaro && <Text style={s.cardDetalhe}>{formatDataBR(metricas.diaMaisCaro.data)}</Text>}
            </View>
            <View style={s.card}>
              <Text style={s.cardRotulo}>Categoria que mais cresceu</Text>
              <Text style={s.cardValor}>{pdfTexto(metricas?.categoriaQueMaisCresceu?.categoria?.nome ?? '—')}</Text>
              {metricas?.categoriaQueMaisCresceu && (
                <Text style={s.cardDetalhe}>+{moeda(metricas.categoriaQueMaisCresceu.variacaoValor)}</Text>
              )}
            </View>
          </View>
        </Secao>

        {temMovimento ? (
          <Grafico titulo="Receitas x despesas" imagem={graficos?.fluxo} />
        ) : (
          <Secao titulo="Receitas x despesas">
            <Text style={s.vazio}>{SEM_MOVIMENTO}</Text>
          </Secao>
        )}

        {temMovimento && <Grafico titulo="Saldo do mês" imagem={graficos?.saldoMes} />}
        {temMovimento && <Grafico titulo="Saldo acumulado" imagem={graficos?.saldoAcumulado} />}

        <Secao titulo="Gastos por recurso">
          {recursos.length ? (
            <View style={s.tabela}>
              {recursos.map((r, i) => (
                <View key={r.recurso} style={[s.tabelaLinha, i === 0 && { borderTopWidth: 0 }]} wrap={false}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text>{RECURSO_RELATORIO[r.recurso]?.label ?? r.recurso}</Text>
                      <Text>
                        {moeda(r.valor)} · {pdfTexto(formatPercentual(r.percentual))}
                      </Text>
                    </View>
                    <View style={s.barraFundo}>
                      <View style={[s.barra, { width: `${Math.min(100, Number(r.percentual))}%` }]} />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={s.vazio}>{SEM_MOVIMENTO}</Text>
          )}
        </Secao>

        <Secao titulo="Maiores gastos">
          {maiores.length ? (
            <Tabela
              colunas={[
                { titulo: '#', flex: 0.3 },
                { titulo: 'Descrição', flex: 2.4 },
                { titulo: 'Categoria', flex: 1.4 },
                { titulo: 'Data', flex: 0.9 },
                { titulo: 'Valor', flex: 1.2, direita: true },
              ]}
              linhas={maiores.map((g, i) => [
                i + 1,
                g.descricao,
                g.categoria?.nome ?? 'Sem categoria',
                formatDataBR(g.data),
                moeda(g.valor),
              ])}
            />
          ) : (
            <Text style={s.vazio}>{SEM_MOVIMENTO}</Text>
          )}
        </Secao>

        <Secao titulo="Gastos por categoria (meses do gráfico)" podeQuebrar>
          {categorias.length ? (
            <Tabela
              colunas={[
                { titulo: 'Categoria', flex: 3 },
                { titulo: 'Total', flex: 1.2, direita: true },
              ]}
              linhas={categorias.map((c) => [c.nome, moeda(c.total)])}
            />
          ) : (
            <Text style={s.vazio}>{SEM_MOVIMENTO}</Text>
          )}
        </Secao>

        <View style={s.rodape} fixed>
          <Text>Pulso · Relatório financeiro · {pdfTexto(periodo?.rotulo)}</Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
