---
card_id: "PULSO-TASK-250"
title: "Exportação em Excel com aba de resumo e abas de tabelas"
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
---

# [TASK] Exportação em Excel com aba de resumo e abas de tabelas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. Decisão do PO: Excel (`.xlsx`) com a primeira aba de resumo/gráficos e as demais com tabelas organizadas.

## 🛠️ Implementação

### `web/package.json` (EXISTENTE — MODIFICAR)
- Adicionar `exceljs` (suporta estilos e imagens); carregado com `import('exceljs')` só no clique

### `web/src/utils/reports/reportXlsxWorkbook.js` (NOVO — CRIAR)
- **Resumo:** logo, período, comparativo, métricas, gastos por recurso e gráficos nativos do Excel (`xlsxNativeCharts.js`)
- **Transações:** data, descrição, tipo, categoria, recurso, valor, tags
- **Receitas x Despesas**, **Gastos por recurso**, **Evolução do saldo**, **Maiores gastos**, **Categorias**
- Cabeçalho roxo com texto branco, formato `R$ #.##0,00`, datas `dd/mm/aaaa`, primeira linha congelada, autofiltro e larguras ajustadas

### `web/src/components/features/reports/ReportExportMenu.jsx` (NOVO — CRIAR)
- Área "Exportar relatório" com PDF, Excel e CSV (substitui o par de botões soltos do protótipo)

## ✅ Critérios de Aceite

- Abre sem aviso no Excel e no LibreOffice
- Arquivo `pulso-relatorio-YYYY-MM.xlsx`
- Transações vêm de `GET /api/reports/transacoes`; erro 422 mostra a mensagem da API

## 📋 Resumo

### ✅ Concluído
- `exceljs` ^4.4.0 adicionado; chunk `exceljs.min` separado, carregado só no clique
- Planilha com 7 abas conferida com dados reais (523 transações, 2 imagens no Resumo); relida pelo próprio ExcelJS nos testes
- Menu "Exportar" no cabeçalho de `/reports` (PDF, Excel, CSV) com navegação por teclado; ocupa a largura toda no celular
- Resumo refeito (PR #655): logo do Pulso, cartões espaçados e tabelas delimitadas; gráficos viraram **gráficos nativos do Excel** (interativos, ligados às abas de dados) no lugar dos PNGs, injetados por `xlsxNativeCharts.js`
- Corrigido bug do ExcelJS (IDs de imagem duplicados) que trocava a logo de lugar no Excel Web

### ⚠️ Desvios
- `npm audit` acusa `unzipper` (só leitura de xlsx, não usado) e `uuid` como dependências transitivas do `exceljs`; correção só com `--force`
