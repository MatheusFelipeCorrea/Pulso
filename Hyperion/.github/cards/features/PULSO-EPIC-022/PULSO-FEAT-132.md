---
card_id: "PULSO-FEAT-132"
title: "Compra dividida com outras pessoas"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-022"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Compra dividida com outras pessoas

> **Contexto:** Épico PULSO-EPIC-022 · Fase 1 · RF-238

## 📝 Descrição

Como usuário, eu quero marcar quem me deve em uma compra feita no meu cartão.

## ✅ Critérios de aceite

- [ ] Escolher as pessoas e o valor de cada uma
- [ ] Cada parcela gera a cobrança correspondente em Dívidas
- [ ] Cancelar ou estornar a compra ajusta as cobranças em aberto
- [ ] A parte dos outros não conta como gasto meu

## 🎨 Protótipo

- Nova compra parcelada e dividida: `telas/CtCompra.dc.html`
- Emprestei o cartão: `telas/DdCar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-353 — API: Compra dividida com outras pessoas
- PULSO-TASK-354 — Tela: Compra dividida com outras pessoas
