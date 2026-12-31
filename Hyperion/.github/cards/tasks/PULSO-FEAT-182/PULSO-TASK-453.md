---
card_id: "PULSO-TASK-453"
title: "Tela: Lembrete como conta agendada"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-182"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lembrete como conta agendada

> **Contexto:** Feature PULSO-FEAT-182 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Nova conta ou lembrete: `telas/ClNova.dc.html`
- Abrir uma conta: `telas/ClOpc.dc.html`
- Nova conta (celular): `telas/CelClNova.dc.html`
- Abrir uma conta (celular): `telas/CelClOpc.dc.html`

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

- [ ] Lembrete com valor vira conta agendada e "paguei" lança a despesa (RF-416)
- [ ] Lembrete sem valor continua só como aviso
- [ ] Lembretes já existentes são convertidos sem duplicar despesas
- [ ] Sincronização com o Google Agenda continua funcionando
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-452 — API: Lembrete como conta agendada
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
