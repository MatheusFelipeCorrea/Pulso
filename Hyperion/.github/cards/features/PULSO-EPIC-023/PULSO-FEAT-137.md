---
card_id: "PULSO-FEAT-137"
title: "Abastecimento, consumo e quilometragem"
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

# [FEATURE] Abastecimento, consumo e quilometragem

> **Contexto:** Épico PULSO-EPIC-023 · RF-191 · RF-254 · RF-259 · RF-270 · RF-279

## ✅ Critérios de aceite

- [ ] Abastecimentos, km/l e custo por km — RF-191
- [ ] Permitir atualizar a quilometragem do veículo — RF-254
- [ ] Registrar o tipo de combustível (flex, gasolina, álcool, diesel, GNV, elétrico ou híbrido) — RF-259
- [ ] Indicar se compensa álcool ou gasolina pelo consumo do veículo (segunda fase) — RF-270
- [ ] Lembrete para atualizar a quilometragem — RF-279

## 🎨 Protótipo

- Abastecimentos: `telas/VeUso.dc.html`
- Atualizar quilometragem: `telas/VeKm.dc.html`
- Sem histórico ainda: `telas/VeSemh.dc.html`
- Abastecimentos (celular): `telas/CelVeUso.dc.html`
- Abasteci (celular): `telas/CelVeGasto.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-363 — API: Abastecimento, consumo e quilometragem
- PULSO-TASK-364 — Tela: Abastecimento, consumo e quilometragem
