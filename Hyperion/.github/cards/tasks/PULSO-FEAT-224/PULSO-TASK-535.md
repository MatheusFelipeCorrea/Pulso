---
card_id: "PULSO-TASK-535"
title: "Tela: Saldo previsto"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-224"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Saldo previsto

> **Contexto:** Feature PULSO-FEAT-224 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- Conta que não apareceu: `telas/ClHb.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CalendarPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/calendar/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reminderService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Saldo previsto por dia (RF-623)
- [ ] Sobra até o próximo recebimento (RF-624)
- [ ] Melhor dia para pagar (RF-630)
- [ ] Alerta opcional (RF-631)
- [ ] Contas que não apareceram (RF-634)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-534 — API: Saldo previsto
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
