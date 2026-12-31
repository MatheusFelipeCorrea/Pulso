---
card_id: "PULSO-FEAT-160"
title: "Recorrências"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-003"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Recorrências

> **Contexto:** Épico PULSO-EPIC-003 · revisão de dez/2026 · RF-332, RF-333 e RF-341 a RF-343

## ✅ Critérios de aceite

- [ ] Editar "só esta" ou "esta e as próximas" (RF-332)
- [ ] Tela de recorrentes com próxima data, total mensal e pausa (RF-333)
- [ ] Valor variável com estimativa (RF-341)
- [ ] Dia fixo ou enésimo dia útil, escolhido pelo usuário (RF-342)
- [ ] Receita a confirmar a partir do valor e da data informados pelo usuário; nada fixo no sistema (RF-343)
- [ ] Débito automático também espera confirmação

## 🎨 Protótipo

- O que se repete: `telas/Repete.dc.html`
- Agendar e repetir: `telas/TrRepetir.dc.html`
- O que se repete: `telas/TrRepete.dc.html`
- Valor que muda: `telas/TrQuanto.dc.html`
- Só essa ou as próximas: `telas/TrSerie.dc.html`
- Lançou o salário à mão: `telas/TrSal.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-409 — API: Recorrências
- PULSO-TASK-410 — Tela: Recorrências
