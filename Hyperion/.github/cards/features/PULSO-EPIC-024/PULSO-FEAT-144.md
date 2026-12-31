---
card_id: "PULSO-FEAT-144"
title: "Lançamentos da casa e privacidade"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-024"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Lançamentos da casa e privacidade

> **Contexto:** Épico PULSO-EPIC-024 · RF-175 · RF-281 · RF-291 · RF-292

## ✅ Critérios de aceite

- [ ] Separar o que é compartilhado do que é individual — RF-175
- [ ] Marcar "é da casa" no próprio lançamento, inclusive no cartão — RF-281
- [ ] Contestar lançamento antes do acerto — RF-291
- [ ] Histórico de alterações — RF-292

## 🎨 Protótipo

- Gastos: `telas/CaGastos.dc.html`
- Novo gasto da casa: `telas/CaGasto.dc.html`
- Um gasto por dentro: `telas/CaDet.dc.html`
- Gasto contestado: `telas/CaCont.dc.html`
- Gastos (celular): `telas/CelCa1.dc.html`
- Novo gasto (celular): `telas/CelCaGasto.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-377 — API: Lançamentos da casa e privacidade
- PULSO-TASK-378 — Tela: Lançamentos da casa e privacidade
