---
card_id: "PULSO-TASK-171"
title: "Corrigir CSRF na vinculação do Google Agenda (SEC-01)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-085"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
  - "Integração Externa"
---

# [TASK] Corrigir CSRF na vinculação do Google Agenda (SEC-01)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-01** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O `state` do OAuth é o `usuarioId` em claro e `GET /api/calendar/google/callback` é público. Quem souber o id de outra pessoa vincula a própria conta Google à conta dela e recebe os lembretes.

## ✅ Critérios de Aceite

- `state` assinado e de uso único, vinculado à sessão que iniciou o fluxo
- Callback rejeita `state` inválido, expirado ou reutilizado
- Erros do callback redirecionam para o front com status de falha
- Testes cobrem `state` forjado

## 📎 Specs relacionadas

- PULSO-FEAT-031: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-031-google-calendar-oauth-e-sincronizacao/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-171

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
