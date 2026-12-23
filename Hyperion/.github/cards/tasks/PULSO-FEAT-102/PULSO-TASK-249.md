---
card_id: "PULSO-TASK-249"
title: "Exportação em PDF com template do Pulso"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Exportação em PDF com template do Pulso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. PDF "arrumadinho" do período selecionado, gerado no navegador.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportExportMenu.jsx` (NOVO — CRIADO)
- Item "Relatório em PDF"; `import('@react-pdf/renderer')` só no clique; estado "Exportando…" e toast de sucesso/erro
- Substitui o stub vazio `ExportPDFButton/` (removido)

### `web/src/utils/reports/reportPdfDocument.jsx` (NOVO — CRIADO)
- Capa: nome Pulso, "Relatório financeiro", período, nome do usuário e data de geração
- Comparativo (3 cards) + métricas rápidas + gráfico receitas x despesas
- Saldo do mês e saldo acumulado como imagem + gastos por recurso
- Maiores gastos + gastos por categoria
- Rodapé com número da página; paleta roxa do Pulso em fundo claro (impressão)

### `web/src/utils/reports/reportChartImages.js` (NOVO — CRIADO)
- Gráficos desenhados em SVG com paleta clara fixa → PNG via canvas (2×); compartilhado com o Excel

## ✅ Critérios de Aceite

- Arquivo `pulso-relatorio-YYYY-MM.pdf` (intervalos: `pulso-relatorio-YYYY-MM_a_YYYY-MM.pdf`)
- Valores em R$ pt-BR, iguais aos da tela
- O bundle inicial não cresce (import dinâmico conferido no build)

## 📋 Resumo

### ✅ Concluído
- PDF A4 gerado no navegador, conferido com dados reais (3 páginas, gráficos nítidos, paginação)
- Chunk `react-pdf.browser` separado do bundle inicial

### ⚠️ Desvios
- Em vez da análise da categoria selecionada, o PDF traz a tabela de gastos por categoria
- Sinal de menos tipográfico (−) trocado por hífen no PDF (a fonte Helvetica padrão não tem o caractere)
