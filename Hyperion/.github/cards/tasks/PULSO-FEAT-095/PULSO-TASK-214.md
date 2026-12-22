---
card_id: "PULSO-TASK-214"
title: "Não derrubar as telas de viagem quando a cotação falha (BUG-19)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-095"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Não derrubar as telas de viagem quando a cotação falha (BUG-19)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **BUG-19** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Um `502` da cotação redireciona o detalhe para `/trips` e derruba a carga da lista de viagens.

## ✅ Critérios de Aceite

- Lista e detalhe carregam sem cotação, com aviso "Cotação indisponível"
- Teste cobre o erro

## 📎 Specs relacionadas

- PULSO-FEAT-027: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-027-frontend-pagina-viagens-e-moedas/`
- PULSO-FEAT-028: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-028-frontend-detalhe-da-viagem/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-214

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
