---
card_id: "PULSO-TASK-252"
title: "Testes das exportações de relatório"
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
  - "QA / Testes"
---

# [TASK] Testes das exportações de relatório

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102.

## 🛠️ Implementação

### `web/tests/unit/utils/reportExports.test.js` (NOVO — CRIAR)
- CSV: cabeçalho, separador, BOM, formato de valor e data
- Excel: nomes e ordem das abas, cabeçalhos, formato de moeda (lendo o buffer gerado com `exceljs`)
- Nomes de arquivo para mês e intervalo

### `web/tests/unit/components/reportExportMenu.test.jsx` (NOVO — CRIAR)
- Loading durante a geração, toast de erro (incl. 422) e import dinâmico mockado

## ✅ Critérios de Aceite

- `npx vitest run` verde

## 📋 Resumo

### ⏳ Pendente
- Tudo
