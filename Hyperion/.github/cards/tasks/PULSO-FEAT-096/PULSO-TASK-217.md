---
card_id: "PULSO-TASK-217"
title: "Habilitar a importação de OFX, CSV e XLSX (RF-155/156/160) (PRD-01)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-096"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
---

# [TASK] Habilitar a importação de OFX, CSV e XLSX (RF-155/156/160) (PRD-01)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-096 · Achado **PRD-01** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O upload só aceita PDF; os parsers OFX/CSV/XLSX e o mapeamento de colunas CSV existem, mas são inalcançáveis.

## ✅ Critérios de Aceite

- Middleware e web aceitam os quatro formatos
- Passo de mapeamento CSV acessível
- Testes cobrem o upload de cada formato

## 📎 Specs relacionadas

- PULSO-FEAT-010: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-010-importacao-de-extratos-via-dashboard/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-217

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/middlewares/statementImportUploadMiddleware.js` e `Codigo/Pulso/api/src/parsers/xlsxParser.js`: habilitadas as extensões `pdf`, `ofx`, `csv`, `xlsx` e `xls` no middleware de upload (reaproveitando os parsers já existentes e a dependência `xlsx` já instalada em `node_modules`).
- `Codigo/Pulso/web/src/utils/importStatementTypes.js` e `ImportStatementModal.jsx`: liberados os quatro formatos em `EXTENSIONS_BY_TYPE` e no `accept` do seletor de arquivos, destravando também o passo de mapeamento de colunas (`ImportColumnMappingStep`) para CSV/XLSX.
- `Codigo/Pulso/api/tests/unit/middlewares/statementImportUploadMiddleware.test.js`, `Codigo/Pulso/api/tests/unit/parsers/index.test.js` e `Codigo/Pulso/web/tests/unit/components/importStatementModal.test.jsx`: testes automatizados cobrindo o upload e parse de PDF, OFX, CSV (com e sem mapeamento de colunas) e XLSX.
- Spec `PULSO-FEAT-010` (`spec.bdd.md` e `tasks.md`) atualizada.
