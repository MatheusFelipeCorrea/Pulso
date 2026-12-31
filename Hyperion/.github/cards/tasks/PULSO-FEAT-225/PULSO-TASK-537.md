---
card_id: "PULSO-TASK-537"
title: "Tela: Tudo no calendário"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-225"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Tudo no calendário

> **Contexto:** Feature PULSO-FEAT-225 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- O ano inteiro: `telas/ClAno.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CalendarPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/calendar/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reminderService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O calendário mostra tudo com ícone e cor do módulo de origem
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Valores no dia (RF-625)
- [ ] Todos os eventos com data (RF-626)
- [ ] Filtros (RF-628)
- [ ] Resumo da semana (RF-629)
- [ ] Fechamento e melhor dia de compra (RF-632)
- [ ] Visão do ano (RF-633)
- [ ] Ocultar valores (RF-635)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-536 — API: Tudo no calendário
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
