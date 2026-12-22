---
card_id: "PULSO-TASK-168"
title: "Mascarar o email no GET /reset-password/:token (SEC-07)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-084"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Mascarar o email no GET /reset-password/:token (SEC-07)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Achado **SEC-07** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`GET /reset-password/:token` devolve o email completo para quem tiver o token; a task original previa email mascarado.

## ✅ Critérios de Aceite

- Resposta traz o email mascarado (ex.: `ma***@gmail.com`)
- Tela de redefinição continua funcionando
- Teste cobre o formato

## 📎 Specs relacionadas

- PULSO-FEAT-004: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-004-recuperacao-de-senha/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-168

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/authService.js`: `validateResetToken` passa a mascarar `usuario.email` com `maskEmail` antes de responder ao `GET /reset-password/:token`.
- `Codigo/Pulso/api/tests/unit/authService.test.js`: testes para `validateResetToken` verificando o formato mascarado e a rejeição de token inválido.
- Spec `PULSO-FEAT-004` atualizada.
