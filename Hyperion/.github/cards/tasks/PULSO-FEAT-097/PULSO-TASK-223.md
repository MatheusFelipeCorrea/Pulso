---
card_id: "PULSO-TASK-223"
title: "Evitar que a landing pisque para usuário logado (PRD-16)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-097"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Evitar que a landing pisque para usuário logado (PRD-16)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-16** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A landing renderiza antes do redirect enquanto a sessão é verificada.

## ✅ Critérios de Aceite

- Mesmo comportamento do `GuestRoute` (nada renderiza até verificar)
- Teste cobre o redirect

## 📎 Specs relacionadas

- PULSO-FEAT-036: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-036-shell-e-roteamento-publico/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-223

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
