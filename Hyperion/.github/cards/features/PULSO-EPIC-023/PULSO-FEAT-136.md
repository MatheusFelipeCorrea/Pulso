---
card_id: "PULSO-FEAT-136"
title: "Custos e custo real por mês"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-023"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Custos e custo real por mês

> **Contexto:** Épico PULSO-EPIC-023 · RF-189 · RF-190 · RF-192 · RF-253 · RF-256 · RF-257

## ✅ Critérios de aceite

- [ ] Despesas por tipo — RF-189
- [ ] Custo mensal médio, com a desvalorização — RF-190
- [ ] IPVA estimado pelo estado (segunda fase) — RF-192
- [ ] Permitir informar valor de compra, IPVA e seguro de um veículo que o usuário já possui — RF-253
- [ ] Permitir marcar o veículo em um gasto de Transações ou do cartão, sem lançar duas vezes — RF-256
- [ ] Os dados de veículos devem entrar no download dos dados e na exclusão da conta — RF-257

## 🎨 Protótipo

- Quanto custa de verdade: `telas/VeCustos.dc.html`
- Abasteci: `telas/VeGasto.dc.html`
- Valores escondidos: `telas/VeOculto.dc.html`
- Custos (celular): `telas/CelVeDet.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-361 — API: Custos e custo real por mês
- PULSO-TASK-362 — Tela: Custos e custo real por mês
