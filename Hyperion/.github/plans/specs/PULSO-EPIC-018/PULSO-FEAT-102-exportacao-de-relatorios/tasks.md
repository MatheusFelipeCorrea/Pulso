# Tasks — Exportação de relatórios (PDF, Excel e CSV)

## From Spec

| # | Scenario | Task | Layer | Complexity | Card |
|---|----------|------|-------|------------|------|
| 1 | 3, 10, 11, 13 | PDF A4 com template do Pulso e gráficos como imagem | UI/Util | Medium | PULSO-TASK-249 |
| 2 | 1, 2, 8, 9, 12 | Planilha Excel (7 abas) e menu "Exportar" | UI/Util | Medium | PULSO-TASK-250 |
| 3 | 4, 5, 6, 7 | CSV das transações | Util | Low | PULSO-TASK-251 |
| 4 | 1–13 | Testes das exportações | QA | Low | PULSO-TASK-252 |

## Implementation Order
1. Utilitários puros: nome do arquivo e formatação (`reportExportFormat`), CSV (`reportCsv`), download (`downloadArquivo`)
2. Gráficos em SVG com paleta clara e rasterização em PNG (`reportChartImages`)
3. Planilha (`reportXlsxWorkbook`, ExcelJS injetado) e PDF (`reportPdfDocument`)
4. Menu `ReportExportMenu` com imports dinâmicos no cabeçalho de `ReportsPage`
5. Remoção dos stubs vazios `ExportCSVButton/` e `ExportPDFButton/`
6. Testes Vitest, build (chunks separados) e verificação no navegador
