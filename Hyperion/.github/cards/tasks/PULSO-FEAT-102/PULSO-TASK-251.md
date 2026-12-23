---
card_id: "PULSO-TASK-251"
title: "Exportação das transações em CSV"
status: "Backlog"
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

### `web/src/components/features/reports/ExportCSVButton/ExportCSVButton.jsx` (EXISTENTE, vazio — MODIFICAR)
- Usa `papaparse` (já instalado) para gerar o arquivo a partir de `GET /api/reports/transacoes`

## 📐 Regras de Negócio

- Separador `;`, UTF-8 com BOM, vírgula decimal (abre certo no Excel pt-BR)
- Colunas: Data; Descrição; Tipo; Categoria; Recurso; Valor; Tags
- Arquivo `pulso-transacoes-YYYY-MM.csv`

## ✅ Critérios de Aceite

- Acentos corretos ao abrir no Excel
- Período sem transações → toast "Nada para exportar neste período"

## 📋 Resumo

### ⏳ Pendente
- Tudo
