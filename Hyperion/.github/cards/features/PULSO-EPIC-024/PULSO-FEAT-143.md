---
card_id: "PULSO-FEAT-143"
title: "Espaço: criação, membros e saída"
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

# [FEATURE] Espaço: criação, membros e saída

> **Contexto:** Épico PULSO-EPIC-024 · RF-174 · RF-286 · RF-287 · RF-288 · RF-289 · RF-293

## ✅ Critérios de aceite

- [ ] Criar um espaço de casal, família ou república — RF-174
- [ ] Saída do espaço, com histórico e pendências — RF-286
- [ ] Escolher e trocar o jeito de organizar — RF-287
- [ ] Tipos casal, família e república — RF-288
- [ ] Pessoa sem conta, vinculada depois — RF-289
- [ ] Download e exclusão de dados, preservando o histórico dos demais — RF-293
- [ ] Não existe um modo de casal separado para escolher o que a outra pessoa vê: a privacidade vale lançamento por lançamento

## 🎨 Protótipo

- Novo espaço, o tipo: `telas/CaCriar.dc.html`
- Novo espaço, o jeito de organizar: `telas/CaCriar2.dc.html`
- Novo espaço, as pessoas: `telas/CaCriar3.dc.html`
- Chamar alguém: `telas/CaChamar.dc.html`
- Sair da casa: `telas/CaSair.dc.html`
- Nenhum espaço: `telas/CaVazio.dc.html`
- Só você na casa: `telas/CaSo.dc.html`
- Quem não administra: `telas/CaMembro.dc.html`
- Pessoas: `telas/CaGente.dc.html`
- Novo espaço (celular): `telas/CelCaCriar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-375 — API: Espaço: criação, membros e saída
- PULSO-TASK-376 — Tela: Espaço: criação, membros e saída
