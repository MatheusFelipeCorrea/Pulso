---
card_id: "PULSO-FEAT-170"
title: "Ajustes de viagem e preços"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-005"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Ajustes de viagem e preços

> **Contexto:** Épico PULSO-EPIC-005 · revisão de dez/2026 · RF-374, RF-376 e RF-386

## ✅ Critérios de aceite

- [ ] Viagem passada pode ser editada (RF-374)
- [ ] Fonte de preços da Amadeus substituída (RF-376)
- [ ] Preço marcado como cotação ou estimativa, com data (RF-386)
- [ ] Não há busca de cruzeiro nem de passagem de ônibus com horário
- [ ] Quando os sites não respondem, a tela explica e mostra a última cotação guardada

## 🎨 Protótipo

- Voos com preço de agora: `telas/VgVoos.dc.html`
- Procurando o preço: `telas/VgBusca.dc.html`
- Os sites não responderam: `telas/VgLimite.dc.html`
- Quem vende: `telas/VgVende.dc.html`
- Passagens (celular): `telas/CelVgVoos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-429 — API: Ajustes de viagem e preços
- PULSO-TASK-430 — Tela: Ajustes de viagem e preços
