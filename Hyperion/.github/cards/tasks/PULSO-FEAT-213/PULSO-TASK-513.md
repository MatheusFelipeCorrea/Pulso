---
card_id: "PULSO-TASK-513"
title: "Tela: Antes de gastar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-213"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Antes de gastar

> **Contexto:** Feature PULSO-FEAT-213 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Dia 12, com aviso de ritmo: `telas/OrMeio.dc.html`
- Posso comprar isso?: `telas/OrPc.dc.html`
- Quanto resta, na hora de lançar: `telas/OrTr.dc.html`
- Avisos do orçamento: `telas/OrAv.dc.html`
- Aviso de ritmo (celular): `telas/CelOrM.dc.html`
- Posso comprar? (celular): `telas/CelOrP.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/BudgetPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/budget/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/budgetService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Quanto por dia (RF-561)
- [ ] Aviso de ritmo (RF-564)
- [ ] Alertas configuráveis (RF-565)
- [ ] Simular compra (RF-567)
- [ ] Contas fixas reservadas (RF-568)
- [ ] Aviso no lançamento (RF-571)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-512 — API: Antes de gastar
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
