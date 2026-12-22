---
card_id: "PULSO-TASK-174"
title: "Bloquear SSRF na busca de imagem do item de compra (SEC-03)"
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
---

# [TASK] Bloquear SSRF na busca de imagem do item de compra (SEC-03)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-03** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`resolver-imagem` e o auto-resolve fazem `fetch` no servidor de qualquer URL http/https, sem bloquear hosts internos.

## ✅ Critérios de Aceite

- Só `http(s)`, com bloqueio de loopback, redes privadas e link-local (inclusive após resolver o DNS)
- Limite de redirecionamentos e de tamanho da resposta
- Testes cobrem URLs internas

## 📎 Specs relacionadas

- PULSO-FEAT-055: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-055-imagens-do-item-de-compra/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-174

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
