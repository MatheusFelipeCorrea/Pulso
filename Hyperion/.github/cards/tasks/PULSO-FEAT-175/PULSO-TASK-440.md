---
card_id: "PULSO-TASK-440"
title: "Tela: Insights que explicam e avisam"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-175"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Insights que explicam e avisam

> **Contexto:** Feature PULSO-FEAT-175 · Épico PULSO-EPIC-013 · site

## 🎨 Protótipo

- Por que esse numero: `telas/PorQue.dc.html`
- Insights, com alguns escondidos: `telas/AsEsc.dc.html`
- Por quê? (celular): `telas/CelAsPq.dc.html`
- A retrospectiva: `telas/Retro.dc.html`
- Seu 2026, Abertura: `telas/AsR0.dc.html`
- Seu 2026, Pra compartilhar: `telas/AsR8.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/InsightsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/insights/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/insightService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O "Por quê?" abre os gastos que geraram o número
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Ver as transações por trás do insight (RF-408)
- [ ] Útil ou não útil, com dispensa (RF-409)
- [ ] Aviso na hora, respeitando as preferências de notificação (RF-410)
- [ ] Retrospectiva do ano, fase 2 (RF-411)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-439 — API: Insights que explicam e avisam
- PULSO-TASK-330 — Insights no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
