---
card_id: "PULSO-TASK-191"
title: "Mostrar o resultado real da sincronização no toast (BUG-11)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Mostrar o resultado real da sincronização no toast (BUG-11)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **BUG-11** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O toast "criado e sincronizado com o Google Agenda" aparece mesmo quando o sync falhou.

## ✅ Critérios de Aceite

- Toast usa `sincronizado` da resposta da API
- Falha de sync mostra aviso

## 📎 Specs relacionadas

- PULSO-FEAT-034: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-034-frontend-calendario-e-lembretes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-191

## 📋 Resumo

### ✅ Entregue
- `web/src/utils/reminderUtils.js`: novo `getReminderSaveFeedback`, que decide o toast a partir do `sincronizado` devolvido pela API.
- `web/src/pages/CalendarPage.jsx`: criação e edição usam o lembrete retornado; sync pedido e não realizado mostra `toast.warning` em vez da mensagem de sucesso.
- Testes: `tests/unit/utils/reminderUtils.test.js` (sucesso, falha na criação, falha na edição, sync não pedido).
- Observação: o `npm run lint` do web já tinha erros anteriores (inclusive em `CalendarPage.jsx`, regras `react-hooks/*`); esta mudança não adicionou nenhum.
