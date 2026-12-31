---
card_id: "PULSO-TASK-457"
title: "Tela: Organizar e pagar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-184"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Organizar e pagar

> **Contexto:** Feature PULSO-FEAT-184 · Épico PULSO-EPIC-006 · site

## 🎨 Protótipo

- Só essa ou as próximas: `telas/ClEsc.dc.html`
- Paguei atrasado, multa e juros: `telas/ClMul.dc.html`
- Débito automático, você confirma: `telas/ClDeb.dc.html`
- Achei uma parecida: `telas/ClPar.dc.html`
- Apagou no Google: `telas/ClGoo.dc.html`
- Paguei atrasado (celular): `telas/CelClPaga.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CalendarPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/calendar/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reminderService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Pagar atrasado abre multa e juros na mesma janela
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Pular ou editar a série (RF-418)
- [ ] Semanal, anual e com término (RF-419)
- [ ] Pix ou código de barras (RF-420)
- [ ] Resumo do mês (RF-422)
- [ ] Lembretes automáticos dos módulos (RF-424)
- [ ] Multa e juros (RF-427)
- [ ] Mudança de valor (RF-428)
- [ ] Modelos (RF-429)
- [ ] Lista (RF-430)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-456 — API: Organizar e pagar
- PULSO-TASK-326 — Calendário e lembretes no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
