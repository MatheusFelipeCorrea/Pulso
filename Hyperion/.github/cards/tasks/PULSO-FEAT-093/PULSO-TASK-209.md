---
card_id: "PULSO-TASK-209"
title: "Garantir armazenamento persistente das imagens de compra (BUG-25)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-093"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Infra / DevOps"
---

# [TASK] Garantir armazenamento persistente das imagens de compra (BUG-25)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-093 · Achado **BUG-25** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Sem Vercel Blob, as imagens ficam em `uploads/compras`, que some a cada deploy no Render.

## ✅ Critérios de Aceite

- Produção e dev usam storage persistente (verificar a configuração)
- Sem storage persistente, o upload é recusado com mensagem clara

## 📎 Specs relacionadas

- PULSO-FEAT-055: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-055-imagens-do-item-de-compra/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-209

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
