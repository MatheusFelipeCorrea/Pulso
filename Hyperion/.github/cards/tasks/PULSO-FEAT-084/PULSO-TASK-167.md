---
card_id: "PULSO-TASK-167"
title: "Evitar enumeração de contas no login e na recuperação de senha (SEC-06)"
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

# [TASK] Evitar enumeração de contas no login e na recuperação de senha (SEC-06)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Achado **SEC-06** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

No login, o `403` de email não verificado é devolvido antes da checagem da senha. Na recuperação, falha de SMTP devolve `503` só para contas que existem.

## ✅ Critérios de Aceite

- Login confere a senha antes de informar que o email não foi verificado
- Recuperação de senha responde sempre a mesma mensagem genérica, registrando a falha de envio só no log
- Testes cobrem os dois casos

## 📎 Specs relacionadas

- PULSO-FEAT-002: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-002-login-sessao-jwt-e-logout/`
- PULSO-FEAT-004: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-004-recuperacao-de-senha/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-167

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/authService.js`: em `loginUser`, a comparação `bcrypt.compare` agora ocorre antes da verificação de `usuario.verificado` (senha errada sempre devolve `401` genérico); em `requestPasswordReset`, falha de envio de email é registrada via `logger.warn` mantendo o retorno genérico `200`.
- `Codigo/Pulso/api/tests/unit/authService.test.js`: testes cobrindo senha incorreta em conta não verificada (`401`) e falha de SMTP em `requestPasswordReset` retornando resposta genérica e registrando log.
- Specs `PULSO-FEAT-002` e `PULSO-FEAT-004` atualizadas.
