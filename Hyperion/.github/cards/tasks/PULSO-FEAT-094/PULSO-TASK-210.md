---
card_id: "PULSO-TASK-210"
title: "Corrigir a paginação da lista de dívidas (BUG-16b)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-094"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Corrigir a paginação da lista de dívidas (BUG-16b)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-094 · Achado **BUG-16b** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A lista filtra em memória depois de paginar; a página vem com menos itens e o `X-Total-Count` ignora o filtro.

## ✅ Critérios de Aceite

- Filtro aplicado no banco antes da paginação
- Total coerente com o filtro
- Teste cobre o cabeçalho

## 📎 Specs relacionadas

- PULSO-FEAT-064: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-064-backend-api-core-de-dividas/`
- PULSO-FEAT-068: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-068-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-210

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
