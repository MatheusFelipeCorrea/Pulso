---
card_id: "PULSO-TASK-539"
title: "Tela: Calendário fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-226"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Calendário fase 2

> **Contexto:** Feature PULSO-FEAT-226 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- E se eu mudar algo?: `telas/ClSe.dc.html`
- O ano inteiro: `telas/ClAno.dc.html`
- E se eu mudar algo? (celular): `telas/CelClSe.dc.html`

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

- [ ] Semana (RF-636)
- [ ] Mapa de calor (RF-637)
- [ ] Simular outro dia (RF-638)
- [ ] Apple e Outlook (RF-639)
- [ ] Arrastar (RF-640)
- [ ] Datas importantes (RF-641)
- [ ] PDF (RF-642)
- [ ] Dias sem gastar (RF-643)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-538 — API: Calendário fase 2
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
