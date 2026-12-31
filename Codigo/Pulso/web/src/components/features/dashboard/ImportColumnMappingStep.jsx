import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'

const CAMPOS = [
  { key: 'data', label: 'Data' },
  { key: 'valor', label: 'Valor' },
  { key: 'descricao', label: 'Descrição' },
]

export function ImportColumnMappingStep({ colunas = [], mapping, onChangeMapping, onSubmit, onBack, loading }) {
  const options = colunas.map((col) => ({ value: col, label: col }))

  return (
    <CorpoDaJanela
      rodape={
        <>
          <Button variant="outline" onClick={onBack} disabled={loading}>
            Voltar
          </Button>
          <Button loading={loading} disabled={!mapping.data || !mapping.valor || !mapping.descricao} onClick={onSubmit}>
            Continuar
          </Button>
        </>
      }
    >
      <p className="ds-dica">Não identificamos as colunas automaticamente. Me diz qual é qual, só dessa vez.</p>
      {CAMPOS.map((campo) => (
        <Select
          key={campo.key}
          label={campo.label}
          placeholder="Selecione a coluna"
          options={options}
          value={mapping[campo.key] ?? null}
          onChange={(value) => onChangeMapping((prev) => ({ ...prev, [campo.key]: value }))}
        />
      ))}
    </CorpoDaJanela>
  )
}
