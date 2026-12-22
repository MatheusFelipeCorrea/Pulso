---
card_id: "PULSO-TASK-171"
title: "Corrigir CSRF na vinculação do Google Agenda (SEC-01)"
status: "Done"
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

### ✅ Entregue
- `googleCalendarService.js`: `obterUrlConexao` gera `state` assinado (HMAC-SHA256 com chave derivada do `JWT_SECRET` e rótulo próprio, para não ser confundido com token de acesso), com `usuarioId`, nonce aleatório e validade de 10 minutos; novo `consumirStateOAuth` valida assinatura e validade e marca o nonce como usado (controle em memória com expiração).
- `calendarController.js`: o callback obtém o usuário só pelo `state` validado; erro devolvido pelo Google, `state` inválido/expirado/reutilizado ou falha na troca do `code` redirecionam para `${FRONTEND_URL}/calendar?google=error`.
- `calendarRoutes.js`: comentário documentando por que o callback é público.
- Testes: `tests/unit/services/googleCalendarService.test.js` (state forjado, adulterado, ausente, reutilizado, expirado) e novo `tests/unit/controllers/calendarController.test.js` (redirects de sucesso/falha).
- Observação: o controle de reuso é por instância (memória); em ambiente com várias instâncias o `state` continua assinado e expira em 10 minutos.
