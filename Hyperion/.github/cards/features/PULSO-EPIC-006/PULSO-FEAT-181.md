---
card_id: "PULSO-FEAT-181"
title: "Ajustes de repetição e avisos"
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

# [FEATURE] Ajustes de repetição e avisos

> **Contexto:** Épico PULSO-EPIC-006 · revisão de dez/2026 · RF-412 a RF-415

## ✅ Critérios de aceite

- [ ] Ocorrência apagada ou movida não volta nem duplica (RF-412)
- [ ] Repetições aparecem nos meses futuros (RF-413)
- [ ] Dias 29 a 31 usam o último dia do mês (RF-414)
- [ ] Aviso não se perde se o dia exato passar (RF-415)

## 🎨 Protótipo

- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- Só essa ou as próximas: `telas/ClEsc.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-450 — API: Ajustes de repetição e avisos
- PULSO-TASK-451 — Tela: Ajustes de repetição e avisos
