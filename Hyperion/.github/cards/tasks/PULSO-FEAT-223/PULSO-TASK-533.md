---
card_id: "PULSO-TASK-533"
title: "Tela: Recebimentos e dias úteis"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-223"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recebimentos e dias úteis

> **Contexto:** Feature PULSO-FEAT-223 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Feriado e dia sem gastar: `telas/ClFr.dc.html`
- Abrir uma conta: `telas/ClOpc.dc.html`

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

- [ ] Recebimento em dia útil (RF-619)
- [ ] Confirmar o recebimento (RF-620)
- [ ] Feriados nacionais (RF-627)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-532 — API: Recebimentos e dias úteis
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
