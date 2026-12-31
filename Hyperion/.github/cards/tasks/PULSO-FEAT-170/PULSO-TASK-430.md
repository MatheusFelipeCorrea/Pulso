---
card_id: "PULSO-TASK-430"
title: "Tela: Ajustes de viagem e preços"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-170"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes de viagem e preços

> **Contexto:** Feature PULSO-FEAT-170 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Voos com preço de agora: `telas/VgVoos.dc.html`
- Procurando o preço: `telas/VgBusca.dc.html`
- Os sites não responderam: `telas/VgLimite.dc.html`
- Quem vende: `telas/VgVende.dc.html`
- Passagens (celular): `telas/CelVgVoos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TripsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/TripDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/trips/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/moedaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada preço diz de onde veio e quando, com link só para sites confiáveis
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Viagem passada pode ser editada (RF-374)
- [ ] Fonte de preços da Amadeus substituída (RF-376)
- [ ] Preço marcado como cotação ou estimativa, com data (RF-386)
- [ ] Não há busca de cruzeiro nem de passagem de ônibus com horário
- [ ] Quando os sites não respondem, a tela explica e mostra a última cotação guardada
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-429 — API: Ajustes de viagem e preços
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
