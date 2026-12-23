---
card_id: "PULSO-TASK-249"
title: "Exportação em PDF com template do Pulso"
status: "Backlog"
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

### `web/src/components/features/reports/ExportPDFButton/ExportPDFButton.jsx` (EXISTENTE, vazio — MODIFICAR)
- Botão "Exportar PDF"; `import('@react-pdf/renderer')` só no clique; estado "Gerando…" e toast de sucesso/erro

### `web/src/utils/reports/reportPdfDocument.jsx` (NOVO — CRIAR)
- Capa: logo/nome Pulso, "Relatório financeiro", período, nome do usuário e data de geração
- Página 1: comparativo (3 cards) + métricas rápidas
- Página 2: gráficos receitas x despesas e evolução do saldo como imagem (SVG do Recharts → PNG via canvas)
- Página 3: gastos por recurso + maiores gastos + análise da categoria selecionada
- Rodapé com número da página; paleta roxa do Pulso em fundo claro (impressão)

## ✅ Critérios de Aceite

- Arquivo `pulso-relatorio-YYYY-MM.pdf` (intervalos: `pulso-relatorio-YYYY-MM_a_YYYY-MM.pdf`)
- Valores em R$ pt-BR, iguais aos da tela
- O bundle inicial não cresce (import dinâmico conferido no build)

## 📋 Resumo

### ⏳ Pendente
- Tudo
