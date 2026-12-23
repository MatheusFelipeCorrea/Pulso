---
card_id: "PULSO-TASK-237"
title: "Ressincronizar com o Google o lembrete reativado"
status: "Done"
type: "Task"
priority: "Low"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Integração Externa"
---

# [TASK] Ressincronizar com o Google o lembrete reativado

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Desdobramento da PULSO-TASK-190 (BUG-10, RN-099) registrado no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Ao pagar um lembrete (`POST /:id/pagar` ou `PATCH` com `pago: true`) o evento do Google é removido e o lembrete fica com `googleEventId: null` e `sincronizado: false` (RN-099). Ao reativá-lo (`PATCH` com `pago: false`), `atualizarLembrete` só sincroniza quando o lembrete já estava sincronizado ou quando `sincronizarGoogle` vem no corpo; como o pagamento zerou esses campos, o lembrete pendente de novo nunca volta para o Google Agenda. Confirmado no código (`reminderService.atualizarLembrete`).

## ✅ Critérios de Aceite

- Reativar (`pago: true → false`) sem `sincronizarGoogle` dispara a mesma sincronização da criação/edição quando o Google está conectado
- Sem Google conectado a reativação funciona e responde `sincronizado: false`, sem erro
- Falha do Google não derruba a reativação
- `sincronizarGoogle: false` explícito continua sendo respeitado

## 📎 Specs relacionadas

- PULSO-FEAT-030: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-030-backend-api-de-lembretes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit referenciando PULSO-TASK-237

## 📋 Resumo

### ✅ Entregue
- `reminderService.atualizarLembrete`: detecta a reativação (`existente.pago === true` e `body.pago === false`); sem `sincronizarGoogle` no corpo, ela passa a querer sync. O fluxo existente cuida do resto: Google desconectado grava `sincronizado: false` e responde sem erro; conectado, `sincronizarLembrete` cria o evento de novo e grava `googleEventId`/`sincronizado: true`.
- Na reativação, falha do Google grava `sincronizado: false` e devolve o lembrete reativado em vez de propagar o erro (as demais edições seguem propagando, como antes).
- Regra antiga de `wantsSync` comentada com a referência da task.
- Testes: `tests/unit/services/reminderService.test.js` › "reativar lembrete pago re-sincroniza com o Google (PULSO-TASK-237)" (conectado, desconectado, falha do Google, `sincronizarGoogle: false` explícito e `pago: false` em lembrete já pendente).
- Decisão registrada: como o pagamento apaga a informação de que o lembrete era sincronizado, qualquer lembrete reativado volta para o Google se a conta estiver conectada (inclusive um que nunca tinha sido sincronizado). O web atual não oferece reativação; o comportamento vale para a API.
