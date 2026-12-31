---
card_id: "PULSO-FEAT-135"
title: "Veículos: cadastro e valor FIPE"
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

# [FEATURE] Veículos: cadastro e valor FIPE

> **Contexto:** Épico PULSO-EPIC-023 · RF-185 · RF-186 · RF-187 · RF-188 · RF-255 · RF-260

## ✅ Critérios de aceite

- [ ] Cadastrar pela FIPE, com placa e apelido opcionais — RF-185
- [ ] Ver o valor FIPE atual — RF-186
- [ ] Curva de desvalorização — RF-187
- [ ] Projeção em 12, 24 e 36 meses (segunda fase) — RF-188
- [ ] Aceitar carros e motos, mais de um veículo por usuário, e permitir marcar como vendido — RF-255
- [ ] Avisar todo mês quanto o valor FIPE do veículo mudou — RF-260
- [ ] Buscar veículo zero ou usado por marca, modelo, ano, km e preço, em vez de lista fixa

## 🎨 Protótipo

- Veículos: `telas/Veiculos.dc.html`
- Novo veículo: `telas/VeNovo.dc.html`
- Novo veículo, os custos: `telas/VeNovo2.dc.html`
- Buscar veículo: `telas/VeBusca.dc.html`
- Buscar veículo, ano, km e preço: `telas/VeBusca2.dc.html`
- Quanto vale na FIPE: `telas/VeValor.dc.html`
- Nenhum veículo: `telas/VeVazio.dc.html`
- FIPE fora do ar: `telas/VeFora.dc.html`
- Cadastro com a FIPE fora: `telas/VeForaN.dc.html`
- Veículo vendido: `telas/VeVend.dc.html`
- Garagem (celular): `telas/CelVeiculos.dc.html`
- Novo veículo (celular): `telas/CelVeNovo.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-359 — API: Veículos: cadastro e valor FIPE
- PULSO-TASK-360 — Tela: Veículos: cadastro e valor FIPE
