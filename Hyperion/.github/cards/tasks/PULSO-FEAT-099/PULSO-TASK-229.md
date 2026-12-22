---
card_id: "PULSO-TASK-229"
title: "Remover arquivos vazios legados do web (TST-04)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-099"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Débito Técnico"
  - "Refatoração"
---

# [TASK] Remover arquivos vazios legados do web (TST-04)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-04** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Há arquivos de 0 bytes não usados em transações, metas, viagens, lembretes e grupos.

## ✅ Critérios de Aceite

- Arquivos vazios não referenciados removidos (exceto os de chatbot e insights, reservados para a Fase 4)
- Build e testes verdes

## 📎 Specs relacionadas

- PULSO-FEAT-016: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-016-frontend-pagina-de-transacoes/`
- PULSO-FEAT-021: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-021-frontend-pagina-de-metas/`
- PULSO-FEAT-027: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-027-frontend-pagina-viagens-e-moedas/`
- PULSO-FEAT-034: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-034-frontend-calendario-e-lembretes/`
- PULSO-FEAT-044: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-044-frontend-grupos-lista-e-detalhe/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-229

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
