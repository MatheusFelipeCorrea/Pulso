---
card_id: "PULSO-TASK-432"
title: "Tela: Planejamento completo"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-171"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejamento completo

> **Contexto:** Feature PULSO-FEAT-171 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Planejando, com pago e guardado: `telas/VgResumo.dc.html`
- Viagem, planejando (celular): `telas/CelVgResumo.dc.html`
- Desenhos pra viagem: `telas/DsViagem.dc.html`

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

- [ ] Fases da viagem e resumo final (RF-375)
- [ ] Data de volta e viajantes (RF-377)
- [ ] Meta criada a partir da viagem (RF-381)
- [ ] Passagem no orçamento (RF-382)
- [ ] Reserva para imprevistos com porcentagem definida pelo usuário, inicial de 10%, podendo ser zero (RF-387)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-431 — API: Planejamento completo
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
