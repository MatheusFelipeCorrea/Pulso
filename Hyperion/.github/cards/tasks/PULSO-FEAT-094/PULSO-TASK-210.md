---
card_id: "PULSO-TASK-210"
title: "Corrigir a paginação da lista de dívidas (BUG-16b)"
status: "Done"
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

### ✅ Entregue
- Causa: no Express 5 o `validateMiddleware` não consegue substituir `req.query`; `quitada` chegava como string `"false"`, o banco não filtrava a aba e o front descartava os itens depois de paginar.
- `debtController.listar` passa a usar os filtros convertidos por `listarDividasQuerySchema` (chamada antiga comentada).
- `debtService.listarDividas` alinha a coluna `quitada` das dívidas com pagamentos (`debtRepository.listarComPagamentos` + `sincronizarQuitacao`) antes de paginar; o filtro em memória não descarta mais tudo quando `direcao=TODOS`.
- Testes: `tests/unit/controllers/debtController.test.js` (filtros convertidos e cabeçalhos `X-Total-*`) e 3 testes novos em `debtService.test.js`.
- Specs FEAT-064 (Scenario 2) e FEAT-068 (`tasks.md`) atualizadas.
- Observação: o mesmo problema de `req.query` afeta as outras rotas que validam query; não foi alterado aqui para não mudar o comportamento delas.
