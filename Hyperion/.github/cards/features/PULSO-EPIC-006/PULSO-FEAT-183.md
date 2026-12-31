---
card_id: "PULSO-FEAT-183"
title: "Avisos sob controle"
status: "Backlog"
type: "Feature"
priority: "Medium"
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

# [FEATURE] Avisos sob controle

> **Contexto:** Épico PULSO-EPIC-006 · revisão de dez/2026 · RF-417, RF-421, RF-423, RF-425, RF-426 e RF-432

## ✅ Critérios de aceite

- [ ] Aviso opcional por lembrete, inclusive o de vencida (RF-432)
- [ ] Conta vencida continua avisando até ser paga (RF-417)
- [ ] Adiar (RF-421)
- [ ] Email (RF-423)
- [ ] Vários avisos (RF-425)
- [ ] Avisos do dia juntos (RF-426)
- [ ] Nenhuma conta atrasada sai da lista sozinha

## 🎨 Protótipo

- Os avisos: `telas/ClCfg.dc.html`
- Abrir uma atrasada: `telas/ClAtr.dc.html`
- Emails das contas: `telas/EmailsLemb.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-454 — API: Avisos sob controle
- PULSO-TASK-455 — Tela: Avisos sob controle
