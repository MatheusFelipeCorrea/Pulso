---
card_id: "PULSO-TASK-225"
title: "Tornar a idempotência e o retry da mensageria confiáveis (BUG-24)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-098"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Arquitetura"
---

# [TASK] Tornar a idempotência e o retry da mensageria confiáveis (BUG-24)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-098 · Achado **BUG-24** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A idempotência fica só em memória (reinício perde a deduplicação); o retry não tem atraso; as filas não têm TTL.

## ✅ Critérios de Aceite

- Idempotência persistente (banco ou Key Value)
- Retry com atraso crescente
- TTL definido por fila
- Testes cobrem reinício e retry

## 📎 Specs relacionadas

- PULSO-FEAT-077: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-077-infraestrutura-rabbitmq-conexao-topologia-e-publishorrun/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-225

## 📋 Resumo

### ✅ Entregue
- Tabela `mensagens_processadas` (model `MensagemProcessada` + migration idempotente `20260805120000`) e `createPersistentIdempotencyStore` (cache em memória + banco, degrada para memória se o banco falhar, limpeza por TTL a cada hora).
- Retry com atraso crescente (2 s, 10 s, 30 s); a mensagem fica sem ack durante a espera (reentregue pelo broker se o processo cair) e volta à fila com `nack` se a republicação falhar.
- TTL por fila via `expiration` por mensagem (jobs 1 h, eventos 24 h); não altera `x-message-ttl` das filas já declaradas para não causar PRECONDITION_FAILED.
- Testes: `idempotency.persistent.test.js` (novo), `consumer.test.js` e `publisher.test.js` ampliados.
