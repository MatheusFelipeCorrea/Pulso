import { Banknote, Bus, CreditCard, Utensils } from 'lucide-react'

// PULSO-TASK-217 (PRD-01 / RF-155, RF-156, RF-160): habilitar PDF, OFX, CSV e XLSX
// const PDF_ACCEPT = '.pdf,application/pdf'
export const IMPORT_STATEMENT_ACCEPT =
  '.pdf,.ofx,.csv,.xlsx,.xls,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'

const ALLOWED_IMPORT_EXTENSIONS = ['pdf', 'ofx', 'csv', 'xlsx', 'xls']

/** Tipos de importação de extrato (RF-155/156/160). */
export const IMPORT_STATEMENT_TYPES = [
  {
    id: 'CONTA',
    label: 'Extrato da conta',
    description: 'Bancos e contas digitais',
    accept: IMPORT_STATEMENT_ACCEPT,
    icon: CreditCard,
    recurso: 'DINHEIRO',
  },
  {
    id: 'VT',
    label: 'Vale-Transporte',
    description: 'Qualquer operadora de VT',
    accept: IMPORT_STATEMENT_ACCEPT,
    icon: Bus,
    recurso: 'VT',
  },
  {
    id: 'VA',
    label: 'Vale-Alimentação',
    description: 'Pluxee, Swile e demais operadoras',
    accept: IMPORT_STATEMENT_ACCEPT,
    icon: Banknote,
    recurso: 'VA',
  },
  {
    id: 'VR',
    label: 'Vale-Refeição',
    description: 'Pluxee, Alelo e demais operadoras',
    accept: IMPORT_STATEMENT_ACCEPT,
    icon: Utensils,
    recurso: 'VR',
  },
]

const EXTENSIONS_BY_TYPE = {
  CONTA: ALLOWED_IMPORT_EXTENSIONS,
  VT: ALLOWED_IMPORT_EXTENSIONS,
  VA: ALLOWED_IMPORT_EXTENSIONS,
  VR: ALLOWED_IMPORT_EXTENSIONS,
}

export function getImportStatementType(id) {
  return IMPORT_STATEMENT_TYPES.find((t) => t.id === id) ?? null
}

export function isImportFileAllowed(file, typeId) {
  if (!file || !typeId) return false
  const ext = file.name.split('.').pop()?.toLowerCase()
  return Boolean(ext && EXTENSIONS_BY_TYPE[typeId]?.includes(ext))
}

export function formatImportFormats() {
  return 'PDF, OFX, CSV ou XLSX'
}
