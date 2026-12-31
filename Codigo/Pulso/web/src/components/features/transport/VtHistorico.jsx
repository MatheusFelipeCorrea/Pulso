import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bus, HandCoins } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

const dia = (iso) => format(parseISO(iso), "EEEE, d 'de' MMMM", { locale: ptBR })

/** Quanto a pessoa ganhou ou perdeu ao vender o vale por menos ou por mais. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function falarDiferenca(valor) {
  const n = Number(valor)
  if (!n) return 'mesmo valor'
  return n > 0 ? `${formatCurrency(n)} a mais` : `${formatCurrency(-n)} a menos`
}

const Uso = ({ uso }) => (
  <Linha
    as="li"
    icone={
      <Tile cor="azul">
        <Bus size={18} />
      </Tile>
    }
    nome={`${uso.quantidade} ${uso.quantidade === 1 ? 'passagem' : 'passagens'}`}
    apoio={`${dia(uso.data)}, ${formatCurrency(Number(uso.valorPorPassagem))} cada`}
    valor={`− ${formatCurrency(Number(uso.total))}`}
  />
)

const Venda = ({ venda }) => (
  <Linha
    as="li"
    icone={
      <Tile cor="verde">
        <HandCoins size={18} />
      </Tile>
    }
    nome={venda.nomeComprador}
    apoio={`${dia(venda.dataVenda)}, ${formatCurrency(Number(venda.valorNominal))} de vale, ${falarDiferenca(venda.diferenca)}`}
    valor={`+ ${formatCurrency(Number(venda.valorRecebido))}`}
    tom="entrou"
  />
)

export function VtHistorico({
  aba,
  onAba,
  usos,
  vendas,
  loading,
  falhou,
  onRetry,
  onUsar,
  onVender,
  onMais,
  buscandoMais,
}) {
  const deUsos = aba === 'usos'
  const dados = deUsos ? usos : vendas
  const itens = (deUsos ? usos?.usos : vendas?.vendas) ?? []
  const { totais = {}, paginacao } = dados ?? {}

  return (
    <Quadro
      titulo="Histórico"
      acao={
        <SegmentedControl
          aria-label="Histórico de"
          value={aba}
          onChange={onAba}
          options={[
            { value: 'usos', label: 'Usos' },
            { value: 'vendas', label: 'Vendas' },
          ]}
        />
      }
    >
      {falhou ? (
        <ErrorState
          title="Não consegui abrir o histórico"
          message="Tá tudo guardado, foi só a busca que falhou."
          onRetry={onRetry}
          size="compact"
        />
      ) : loading && !dados ? (
        [1, 2, 3].map((i) => <Skeleton key={i} height={58} />)
      ) : !itens.length ? (
        <EmptyState
          title={deUsos ? 'Nenhum uso nesse mês' : 'Nenhuma venda nesse mês'}
          description={deUsos ? 'Anota quando usar, leva um toque.' : 'Vendeu passagem que sobrou? Anota aqui.'}
          action={{
            label: deUsos ? 'Usei passagem' : 'Vendi passagem',
            onClick: () => (deUsos ? onUsar() : onVender()),
          }}
          size="compact"
        />
      ) : (
        <>
          <ul aria-busy={loading || undefined}>
            {deUsos ? itens.map((u) => <Uso key={u.id} uso={u} />) : itens.map((v) => <Venda key={v.id} venda={v} />)}
          </ul>
          {paginacao?.paginaAtual < paginacao?.paginas ? (
            <Button variant="secondary" fullWidth loading={buscandoMais} onClick={onMais}>
              Ver mais
            </Button>
          ) : null}
          <p className="vt-total">
            {deUsos ? (
              <>
                {totais.totalPassagens} passagens no mês
                <strong>{formatCurrency(Number(totais.totalGasto ?? 0))}</strong>
              </>
            ) : (
              <>
                {formatCurrency(Number(totais.totalNominal ?? 0))} de vale, {falarDiferenca(totais.perdaTotal)}
                <strong>{formatCurrency(Number(totais.totalRecebido ?? 0))}</strong>
              </>
            )}
          </p>
        </>
      )}
    </Quadro>
  )
}
