---
card_id: "PULSO-TASK-438"
title: "Tela: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-174"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-174 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Comprei moeda: `telas/VgMoeda.dc.html`
- Viagens e moedas: `telas/Viagens.dc.html`
- Já fui, o resumo final: `telas/VgFim.dc.html`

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

- [ ] Roteiro dia a dia (RF-391)
- [ ] Moeda comprada e preço médio (RF-392)
- [ ] Comparar destinos (RF-393)
- [ ] Parcelas da viagem (RF-394)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-437 — API: Recursos da fase 2
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
