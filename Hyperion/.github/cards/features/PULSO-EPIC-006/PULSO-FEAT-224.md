---
card_id: "PULSO-FEAT-224"
title: "Saldo previsto"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-006"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Saldo previsto

> **Contexto:** Épico PULSO-EPIC-006 · Calendário · revisão de dez/2026 · RF-623, RF-624, RF-630, RF-631 e RF-634

## ✅ Critérios de aceite

- [ ] Saldo previsto por dia (RF-623)
- [ ] Sobra até o próximo recebimento (RF-624)
- [ ] Melhor dia para pagar (RF-630)
- [ ] Alerta opcional (RF-631)
- [ ] Contas que não apareceram (RF-634)

## 🎨 Protótipo

- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- Conta que não apareceu: `telas/ClHb.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-534 — API: Saldo previsto
- PULSO-TASK-535 — Tela: Saldo previsto
