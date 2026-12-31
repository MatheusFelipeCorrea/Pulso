---
card_id: "PULSO-FEAT-187"
title: "Uso sem esforço"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-025"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Uso sem esforço

> **Contexto:** Épico PULSO-EPIC-025 · revisão de dez/2026 · RF-437, RF-441 e RF-446 a RF-449

## ✅ Critérios de aceite

- [ ] Rotina de uso a confirmar (RF-437)
- [ ] Folgas, feriados e home office (RF-441)
- [ ] Tarifa a partir de uma data (RF-446)
- [ ] Um toque (RF-447)
- [ ] Pelo chat (RF-448)
- [ ] Aviso e confirmação da recarga (RF-449)
- [ ] Confirmar o uso é opcional

## 🎨 Protótipo

- Na sexta, a pergunta: `telas/VtSexta.dc.html`
- Minha rotina: `telas/VtRot.dc.html`
- Confirmar a semana: `telas/VtSem.dc.html`
- Sem rotina, home office: `telas/VtCasa.dc.html`
- Usei passagem: `telas/VtUso.dc.html`
- A passagem mudou: `telas/VtTar.dc.html`
- Confirmar a semana (celular): `telas/CelVtSem.dc.html`
- Minha rotina (celular): `telas/CelVtRot.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-462 — API: Uso sem esforço
- PULSO-TASK-463 — Tela: Uso sem esforço
