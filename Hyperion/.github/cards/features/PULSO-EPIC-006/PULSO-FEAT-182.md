---
card_id: "PULSO-FEAT-182"
title: "Lembrete como conta agendada"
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

# [FEATURE] Lembrete como conta agendada

> **Contexto:** Épico PULSO-EPIC-006 · revisão de dez/2026 · RF-416 · junto de RF-330 e RF-331

## ✅ Critérios de aceite

- [ ] Lembrete com valor vira conta agendada e "paguei" lança a despesa (RF-416)
- [ ] Lembrete sem valor continua só como aviso
- [ ] Lembretes já existentes são convertidos sem duplicar despesas
- [ ] Sincronização com o Google Agenda continua funcionando

## 🎨 Protótipo

- Nova conta ou lembrete: `telas/ClNova.dc.html`
- Abrir uma conta: `telas/ClOpc.dc.html`
- Nova conta (celular): `telas/CelClNova.dc.html`
- Abrir uma conta (celular): `telas/CelClOpc.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-452 — API: Lembrete como conta agendada
- PULSO-TASK-453 — Tela: Lembrete como conta agendada
