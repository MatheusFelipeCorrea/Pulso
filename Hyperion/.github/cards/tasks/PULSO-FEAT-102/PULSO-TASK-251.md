---
card_id: "PULSO-TASK-251"
title: "Exportação das transações em CSV"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
---

# [TASK] Exportação das transações em CSV

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. CSV simples das transações do período, para quem quer importar em outra ferramenta.

## 🛠️ Implementação

### `web/src/utils/reports/reportCsv.js` (NOVO — CRIADO)
- Serializador próprio a partir de `GET /api/reports/transacoes`; item "Transações em CSV" do `ReportExportMenu`
- Substitui o stub vazio `ExportCSVButton/` (removido)

## 📐 Regras de Negócio

- Separador `;`, UTF-8 com BOM, vírgula decimal (abre certo no Excel pt-BR)
- Colunas: Data; Descrição; Tipo; Categoria; Recurso; Valor; Tags
- Arquivo `pulso-transacoes-YYYY-MM.csv`

## ✅ Critérios de Aceite

- Acentos corretos ao abrir no Excel
- Período sem transações → toast "Nada para exportar neste período"

## 📋 Resumo

### ✅ Concluído
- CSV com BOM, `;`, vírgula decimal e as 7 colunas; transferência como "Origem → Destino"
- Proteção contra *CSV injection* (texto iniciado por `=`, `+`, `-`, `@` ganha `'`)

### ⚠️ Desvios
- Sem `papaparse`: a versão instalada tem aviso de segurança no `npm audit` e o formato é simples o bastante para um serializador próprio
