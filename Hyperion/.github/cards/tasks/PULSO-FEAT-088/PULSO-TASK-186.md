---
card_id: "PULSO-TASK-186"
title: "Corrigir a exclusão de recorrência a partir da mãe (BUG-06)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-088"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Corrigir a exclusão de recorrência a partir da mãe (BUG-06)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-06** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

"Esta e futuras" na mãe não apaga a mãe; "só esta" encerra a série sem aviso (filhas órfãs).

## ✅ Critérios de Aceite

- "Esta e futuras" na mãe apaga a mãe e as filhas futuras
- "Só esta" na mãe mantém a série (promove a próxima ocorrência ou avisa)
- Testes cobrem os dois casos

## 📎 Specs relacionadas

- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-186

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
