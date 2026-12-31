---
card_id: "PULSO-TASK-434"
title: "Tela: Durante a viagem"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-172"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Durante a viagem

> **Contexto:** Feature PULSO-FEAT-172 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Viajando, quanto dá pra gastar hoje: `telas/VgLa.dc.html`
- Gasto na moeda de lá: `telas/VgGasto.dc.html`
- Gastos, com passagem paga pela meta: `telas/VgPago.dc.html`
- Comprei, como pagou: `telas/VgPaga.dc.html`
- Passagem comprada, e ônibus e trem: `telas/VgOnibus.dc.html`
- Gastos (celular): `telas/CelVgGastos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TripsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/TripDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/trips/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/moedaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Planejado x real (RF-378)
- [ ] Lançamento em moeda local (RF-379)
- [ ] IOF e taxas ajustáveis (RF-380)
- [ ] Pago e a pagar (RF-388)
- [ ] Quanto pode gastar por dia (RF-389)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-433 — API: Durante a viagem
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
