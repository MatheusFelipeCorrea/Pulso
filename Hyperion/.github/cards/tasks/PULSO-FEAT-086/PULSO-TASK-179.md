---
card_id: "PULSO-TASK-179"
title: "Padronizar a resposta para quem não é membro do grupo (SEC-12)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Padronizar a resposta para quem não é membro do grupo (SEC-12)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **SEC-12** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Não membro recebe `404` no `GET`, mas `403` nas ações de admin, o que revela que o grupo existe.

## ✅ Critérios de Aceite

- Não membro recebe `404` em todas as rotas do grupo
- Teste cobre as rotas principais

## 📎 Specs relacionadas

- PULSO-FEAT-040: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-040-backend-api-core-de-grupos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-179

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
