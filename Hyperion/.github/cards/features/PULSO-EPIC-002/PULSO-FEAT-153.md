---
card_id: "PULSO-FEAT-153"
title: "Ajustes do painel"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-002"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "UX / UI"
---

# [FEATURE] Ajustes do painel

> **Contexto:** Épico PULSO-EPIC-002 · revisão de dez/2026 · RF-314 a RF-317

## ✅ Critérios de aceite

- [ ] Conta sem dados não recebe nota nem "Parabéns" (RF-314)
- [ ] Alerta fechado volta se outra categoria atingir o limite ou se o alerta piorar (RF-315)
- [ ] Contagem de metas e saúde financeira usam todas as metas ativas (RF-316)
- [ ] Despesas sem categoria aparecem como "Sem categoria" no gráfico (RF-317)
- [ ] Percentuais sempre no formato brasileiro (66,7%)

## 🎨 Protótipo

- A nota aberta: `telas/DbNota.dc.html`
- Gasto sem categoria: `telas/DbSemcat.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-395 — API: Ajustes do painel
- PULSO-TASK-396 — Tela: Ajustes do painel
