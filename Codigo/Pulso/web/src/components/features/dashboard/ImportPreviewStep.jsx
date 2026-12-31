import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AlertTriangle, Copy } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Checkbox } from '@/design-system/components/forms/Checkbox/Checkbox.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { categoriaToSelectOption } from '@/utils/filterOptions.js'
import { categoriaCompativelImportacao, isOrigemComSaldoExtrato } from '@/utils/importBeneficioUtils.js'

function formatDateLabel(iso) {
  try {
    return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR })
  } catch {
    return iso
  }
}

export function ImportPreviewStep({
  linhas,
  categorias,
  origem,
  onChangeLinhas,
  onConfirm,
  onBack,
  loading,
  resumo,
  onSaldoExtratoChange,
}) {
  const saldoExtrato = Number(resumo?.saldoExtrato ?? 0)
  const totalDetectadas = resumo?.totalDetectadas ?? linhas.length
  const duplicatas = resumo?.duplicatas ?? 0
  const importaveis = linhas.filter((linha) => !linha.duplicata).length
  const selecionadas = linhas.filter((linha) => linha.incluir !== false && !linha.duplicata).length
  const semCategoria = linhas.filter(
    (linha) => linha.incluir !== false && !linha.duplicata && !linha.categoriaId
  ).length
  const todasSelecionadas = selecionadas === importaveis && importaveis > 0
  const comSaldoExtrato = isOrigemComSaldoExtrato(origem)

  const somar = (tipo) =>
    linhas.reduce((s, l) => s + (l.tipo === tipo && l.incluir !== false && !l.duplicata ? Number(l.valor) : 0), 0)
  const numeros = [
    { nome: 'Achei', valor: totalDetectadas },
    { nome: 'Vão entrar', valor: selecionadas },
    duplicatas > 0 ? { nome: 'Repetidas', valor: duplicatas } : null,
    { nome: 'Entrou', valor: formatCurrency(somar('RECEITA')) },
    { nome: 'Saiu', valor: formatCurrency(somar('DESPESA')) },
  ].filter(Boolean)

  const podeConfirmar =
    (selecionadas > 0 && semCategoria === 0) || (selecionadas === 0 && saldoExtrato > 0 && comSaldoExtrato)

  const toggleAll = (checked) => {
    onChangeLinhas((prev) =>
      prev.map((linha) => ({
        ...linha,
        incluir: linha.duplicata ? false : checked,
      }))
    )
  }

  const updateLinha = (id, patch) => {
    onChangeLinhas((prev) => prev.map((linha) => (linha.id === id ? { ...linha, ...patch } : linha)))
  }

  const categoriaOptions = categorias
    .filter((cat) => cat.tipo === 'RECEITA' || cat.tipo === 'DESPESA')
    .map(categoriaToSelectOption)

  const optionsForLinha = (linha) =>
    categoriaOptions.filter((opt) => {
      const cat = categorias.find((c) => c.id === opt.value)
      return categoriaCompativelImportacao(cat, origem, linha.tipo)
    })

  return (
    <CorpoDaJanela
      className="conferir"
      rodape={
        <>
          <Button variant="outline" onClick={onBack} disabled={loading}>
            Voltar
          </Button>
          <Button loading={loading} disabled={!podeConfirmar} onClick={onConfirm}>
            {selecionadas > 0
              ? `Importar ${selecionadas} ${selecionadas === 1 ? 'transação' : 'transações'}`
              : 'Confirmar saldo'}
          </Button>
        </>
      }
    >
      <dl className="conferir__numeros">
        {numeros.map(({ nome, valor }) => (
          <div key={nome}>
            <dt>{nome}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>

      {comSaldoExtrato ? (
        <div className="conferir__saldo">
          <InputMoney label="Saldo que o extrato mostra" value={saldoExtrato} onChange={onSaldoExtratoChange} />
          <p className="ds-dica">Uso esse valor como o saldo de agora. O que você importar entra só como histórico.</p>
        </div>
      ) : null}

      {semCategoria > 0 ? (
        <p className="conferir__aviso" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          {semCategoria === 1 ? 'Falta escolher a categoria de 1.' : `Falta escolher a categoria de ${semCategoria}.`}
        </p>
      ) : null}

      <div className="conferir__todas">
        <Checkbox checked={todasSelecionadas} onChange={toggleAll} label="Marcar todas, menos as repetidas" />
        <span>
          {selecionadas} de {importaveis}
        </span>
      </div>

      <ul className="conferir__lista">
        {linhas.map((linha) => {
          const receita = linha.tipo === 'RECEITA'
          const incluida = linha.incluir !== false && !linha.duplicata
          return (
            <li key={linha.id} className={cn('conferir__linha', !incluida && 'conferir__linha--fora')}>
              {linha.duplicata ? (
                <Tile cor="ambar" tamanho={32}>
                  <Copy size={16} />
                </Tile>
              ) : (
                <Checkbox
                  checked={linha.incluir !== false}
                  onChange={(checked) => updateLinha(linha.id, { incluir: checked })}
                  ariaLabel={`Incluir ${linha.descricao}`}
                />
              )}
              <div className="conferir__texto">
                <strong>{linha.descricao || 'Sem descrição'}</strong>
                <span>
                  {formatDateLabel(linha.data)}
                  {linha.duplicata ? ', já tá no Pulso' : ''}
                  {linha.categoriaAprendida ? ', categoria que você me ensinou' : ''}
                </span>
              </div>
              <b className={receita ? 'conferir__entrou' : undefined}>
                {receita ? '+' : '−'} {formatCurrency(linha.valor)}
              </b>
              {linha.duplicata ? null : (
                <Select
                  className="conferir__categoria"
                  aria-label={`Categoria de ${linha.descricao}`}
                  options={optionsForLinha(linha)}
                  value={linha.categoriaId}
                  onChange={(value) => {
                    const cat = categorias.find((c) => c.id === value)
                    updateLinha(linha.id, {
                      categoriaId: value,
                      categoriaNome: cat?.nome ?? null,
                      categoriaAprendida: false,
                    })
                  }}
                  placeholder="Categoria"
                />
              )}
            </li>
          )
        })}
      </ul>
    </CorpoDaJanela>
  )
}
