---
card_id: "PULSO-FEAT-147"
title: "Acerto de contas e fechamento do mês"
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

# [FEATURE] Acerto de contas e fechamento do mês

> **Contexto:** Épico PULSO-EPIC-024 · RF-179 · RF-284 · RF-296

## ✅ Critérios de aceite

- [ ] Acerto de contas e quitações — RF-179
- [ ] Fechamento do mês com resumo e acerto único — RF-284
- [ ] Chave Pix no acerto — RF-296
- [ ] O Pulso gera o Pix, mas não processa pagamento nem confirma recebimento

## 🎨 Protótipo

- Acerto: `telas/CaAcerto.dc.html`
- Fechar o mês: `telas/CaFechar.dc.html`
- Pagar o acerto: `telas/CaPix.dc.html`
- Acerto pendente: `telas/CaFechado.dc.html`
- Tudo pago: `telas/CaQuite.dc.html`
- Repasse a quem paga: `telas/CaRepasse.dc.html`
- Acerto (celular): `telas/CelCa3.dc.html`
- Pagar o acerto (celular): `telas/CelCaPix.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-383 — API: Acerto de contas e fechamento do mês
- PULSO-TASK-384 — Tela: Acerto de contas e fechamento do mês
