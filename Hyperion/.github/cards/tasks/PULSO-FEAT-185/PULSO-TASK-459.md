---
card_id: "PULSO-TASK-459"
title: "Tela: Lembrete compartilhado"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-185"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lembrete compartilhado

> **Contexto:** Feature PULSO-FEAT-185 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Contas fixas: `telas/CaFixas.dc.html`
- Nova conta ou lembrete: `telas/ClNova.dc.html`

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

- [ ] Compartilhar um lembrete com a casa (RF-431)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-458 — API: Lembrete compartilhado
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
