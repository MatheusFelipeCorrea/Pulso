import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImportStatementModal } from '@/components/features/dashboard/ImportStatementModal.jsx'
import * as importService from '@/services/importService.js'
import { isImportFileAllowed } from '@/utils/importStatementTypes.js'

vi.mock('@/services/importService.js', () => ({
  analisarExtrato: vi.fn(),
  confirmarImportacao: vi.fn(),
}))

vi.mock('@/hooks/useTransactionFilterOptions.js', () => ({
  useTransactionFilterOptions: () => ({ data: { categorias: [] } }),
}))

const toastError = vi.fn()
const toastSuccess = vi.fn()
const toastInfo = vi.fn()

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({
    error: toastError,
    success: toastSuccess,
    info: toastInfo,
  }),
}))

describe('Importação de extratos OFX/CSV/XLSX/PDF (PRD-01 / PULSO-TASK-217)', { timeout: 15000 }, () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it.each(['extrato.pdf', 'extrato.ofx', 'extrato.csv', 'extrato.xlsx'])(
    'permite arquivo %s em isImportFileAllowed',
    (name) => {
      expect(isImportFileAllowed({ name }, 'CONTA')).toBe(true)
      expect(isImportFileAllowed({ name }, 'VR')).toBe(true)
    }
  )

  it('rejeita extensões não suportadas em isImportFileAllowed', () => {
    expect(isImportFileAllowed({ name: 'virus.exe' }, 'CONTA')).toBe(false)
  })

  it.each(['conta.pdf', 'conta.ofx', 'conta.xlsx'])(
    'envia arquivo %s para analisarExtrato ao selecionar no modal',
    async (filename) => {
      importService.analisarExtrato.mockResolvedValue({
        origem: 'CONTA',
        recurso: 'DINHEIRO',
        parser: 'ofx',
        arquivo: filename,
        totalDetectadas: 1,
        duplicatas: 0,
        linhas: [
          {
            id: 'l1',
            data: '2026-05-10T12:00:00.000Z',
            valor: '50.00',
            descricao: 'Compra Teste',
            tipo: 'DESPESA',
            categoriaId: 'c1',
            incluir: true,
            duplicata: false,
          },
        ],
      })

      render(<ImportStatementModal isOpen onClose={vi.fn()} onImported={vi.fn()} />)

      const importButtons = screen.getAllByRole('button', { name: /Importar arquivo/i })
      fireEvent.click(importButtons[0])

      const fileInput = document.querySelector('input[type="file"]')
      const file = new File(['conteudo'], filename, { type: 'application/octet-stream' })
      fireEvent.change(fileInput, { target: { files: [file] } })

      await waitFor(() => {
        expect(importService.analisarExtrato).toHaveBeenCalledWith({
          arquivo: file,
          origem: 'CONTA',
          mapeamento: undefined,
        })
      })
    }
  )

  it('abre o passo de mapeamento de colunas para CSV não reconhecido e reenvia com mapeamento (RF-160)', async () => {
    importService.analisarExtrato
      .mockResolvedValueOnce({
        origem: 'CONTA',
        recurso: 'DINHEIRO',
        precisaMapeamento: true,
        colunasDisponiveis: ['ColData', 'ColValor', 'ColDesc'],
        parser: 'csv',
      })
      .mockResolvedValueOnce({
        origem: 'CONTA',
        recurso: 'DINHEIRO',
        parser: 'csv',
        arquivo: 'extrato.csv',
        totalDetectadas: 1,
        duplicatas: 0,
        linhas: [],
      })

    render(<ImportStatementModal isOpen onClose={vi.fn()} onImported={vi.fn()} />)

    const importButtons = screen.getAllByRole('button', { name: /Importar arquivo/i })
    fireEvent.click(importButtons[0])

    const fileInput = document.querySelector('input[type="file"]')
    const csvFile = new File(['ColData;ColValor;ColDesc\n10/05/2026;-10,00;Padaria'], 'extrato.csv', {
      type: 'text/csv',
    })
    fireEvent.change(fileInput, { target: { files: [csvFile] } })

    expect(
      await screen.findByText(/Não identificamos as colunas automaticamente/i)
    ).toBeInTheDocument()

    const dataSelect = screen.getByLabelText('Data')
    fireEvent.keyDown(dataSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(dataSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(dataSelect, { key: 'Enter' })

    const valorSelect = screen.getByLabelText('Valor')
    fireEvent.keyDown(valorSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(valorSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(valorSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(valorSelect, { key: 'Enter' })

    const descSelect = screen.getByLabelText('Descrição')
    fireEvent.keyDown(descSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(descSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(descSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(descSelect, { key: 'ArrowDown' })
    fireEvent.keyDown(descSelect, { key: 'Enter' })

    const continuarBtn = screen.getByRole('button', { name: /Continuar/i })
    fireEvent.click(continuarBtn)

    await waitFor(() => {
      expect(importService.analisarExtrato).toHaveBeenLastCalledWith({
        arquivo: csvFile,
        origem: 'CONTA',
        mapeamento: {
          data: 'ColData',
          valor: 'ColValor',
          descricao: 'ColDesc',
        },
      })
    })
  })
})
