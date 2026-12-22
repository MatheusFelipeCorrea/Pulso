---
card_id: "PULSO-TASK-226"
title: "Criar testes HTTP de autenticação e isolamento entre usuários (TST-01)"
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
  - "QA / Testes"
  - "Cibersegurança"
---

# [TASK] Criar testes HTTP de autenticação e isolamento entre usuários (TST-01)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-01** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Quase nenhum módulo tem teste de rota: `401` sem sessão e acesso a dado de outro usuário não são verificados.

## ✅ Critérios de Aceite

- Cada módulo tem testes de rota para `401` e para `404` em dado alheio
- Testes rodam na CI

## 📎 Specs relacionadas

- PULSO-FEAT-012: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-012-backend-api-de-transacoes/`
- PULSO-FEAT-018: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-018-backend-api-de-metas/`
- PULSO-FEAT-024: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-024-backend-api-de-viagens/`
- PULSO-FEAT-030: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-030-backend-api-de-lembretes/`
- PULSO-FEAT-040: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-040-backend-api-core-de-grupos/`
- PULSO-FEAT-046: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-046-backend-api-de-orcamentos/`
- PULSO-FEAT-052: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-052-backend-api-e-painel-de-planejamento/`
- PULSO-FEAT-058: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-058-backend-api-core-de-divisoes/`
- PULSO-FEAT-064: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-064-backend-api-core-de-dividas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-226

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
