---
card_id: "PULSO-TASK-613"
title: "Tela: Mala e pra onde dá pra ir"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-278"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Mala e pra onde dá pra ir

> **Contexto:** Feature PULSO-FEAT-278 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Viagens e moedas: `telas/Viagens.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TripsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/TripDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/trips/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/moedaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A mala desenhada enche conforme a pessoa marca
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] A viagem deve ter uma lista da mala, sugerida pelo destino e pelos dias (RF-849)
- [ ] O sistema deve mostrar para quais destinos o valor guardado já dá (RF-850)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-612 — API: Mala e pra onde dá pra ir
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
