---
card_id: "PULSO-TASK-209"
title: "Garantir armazenamento persistente das imagens de compra (BUG-25)"
status: "Done"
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

### ✅ Entregue
- Verificado `render.yaml`: os serviços `pulso-api-prod` e `pulso-api-dev` já declaram `BLOB_READ_WRITE_TOKEN` (`sync: false`) e `@vercel/blob` já está instalado em `Codigo/Pulso/api/package.json`.
- `Codigo/Pulso/api/src/services/purchaseItemImageStorageService.js`: repassado `token: env.BLOB_READ_WRITE_TOKEN` explicitamente ao `put` do `@vercel/blob` e bloqueado o fallback silencioso em disco efêmero (`uploads/compras`) quando rodando no Render (`RENDER` / `RENDER_SERVICE_ID`, cobrindo prod e dev) ou em `NODE_ENV=production` sem `BLOB_READ_WRITE_TOKEN`, recusando com `503` e mensagem clara. O disco local fica restrito ao desenvolvimento local fora de ambientes hospedados.
- **Nota operacional:** confirmar no painel do Render que a variável secreta `BLOB_READ_WRITE_TOKEN` (`sync: false`) está preenchida tanto em `pulso-api-prod` quanto em `pulso-api-dev`.
- `Codigo/Pulso/api/tests/unit/services/purchaseItemImageStorageService.test.js`: testes cobrindo upload via `@vercel/blob`, recusa `503` no Render (dev/prod) e em `NODE_ENV=production` sem token, e fallback local apenas fora de ambiente hospedado.
- Spec `PULSO-FEAT-055` (`spec.bdd.md` e `tasks.md`) atualizada.
