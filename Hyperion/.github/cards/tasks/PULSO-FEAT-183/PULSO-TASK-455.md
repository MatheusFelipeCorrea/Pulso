---
card_id: "PULSO-TASK-455"
title: "Tela: Avisos sob controle"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-183"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Avisos sob controle

> **Contexto:** Feature PULSO-FEAT-183 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Os avisos: `telas/ClCfg.dc.html`
- Abrir uma atrasada: `telas/ClAtr.dc.html`
- Emails das contas: `telas/EmailsLemb.dc.html`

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

- [ ] Aviso opcional por lembrete, inclusive o de vencida (RF-432)
- [ ] Conta vencida continua avisando até ser paga (RF-417)
- [ ] Adiar (RF-421)
- [ ] Email (RF-423)
- [ ] Vários avisos (RF-425)
- [ ] Avisos do dia juntos (RF-426)
- [ ] Nenhuma conta atrasada sai da lista sozinha
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-454 — API: Avisos sob controle
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
