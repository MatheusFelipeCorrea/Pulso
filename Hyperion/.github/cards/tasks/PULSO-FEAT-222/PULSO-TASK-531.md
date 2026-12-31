---
card_id: "PULSO-TASK-531"
title: "Tela: Ajustes do calendário"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-222"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes do calendário

> **Contexto:** Feature PULSO-FEAT-222 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- Anotar um gasto no dia: `telas/ClLa.dc.html`
- Calendário (celular): `telas/CelClTudo.dc.html`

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

- [ ] Vencidas sempre visíveis (RF-616)
- [ ] Ajustes de importação fora dos dias (RF-617)
- [ ] Transferência identificada (RF-618)
- [ ] Comparar o mesmo período (RF-621)
- [ ] Lançar a partir do dia (RF-622)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-530 — API: Ajustes do calendário
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
