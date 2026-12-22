---
card_id: "PULSO-TASK-181"
title: "Voltar ao polling quando o chat:join é negado (BUG-23)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Voltar ao polling quando o chat:join é negado (BUG-23)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **BUG-23** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O front ignora o ack negado do `chat:join` e fica sem atualização do chat até reconectar.

## ✅ Critérios de Aceite

- Ack negado mantém o polling ativo
- Teste cobre o fallback

## 📎 Specs relacionadas

- PULSO-FEAT-082: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-082-chat-de-grupo-em-tempo-real/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-181

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
