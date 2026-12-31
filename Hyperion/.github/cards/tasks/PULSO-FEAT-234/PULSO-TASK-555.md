---
card_id: "PULSO-TASK-555"
title: "Tela: Fila e decisão"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-234"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Fila e decisão

> **Contexto:** Feature PULSO-FEAT-234 · Épico PULSO-EPIC-010 · site

## 🎨 Protótipo

- Planejar compra: `telas/Compras.dc.html`
- Dinheiro extra: `telas/CpExt.dc.html`
- Um desejo por dentro: `telas/CpDet.dc.html`
- Um desejo por dentro (celular): `telas/CelCpD.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/PurchasePlanningPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/purchase-planning/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada desejo mostra em que mês cabe
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Fila por prioridade (RF-668)
- [ ] Reordenar (RF-676)
- [ ] Data desejada (RF-677)
- [ ] Cabe hoje (RF-678)
- [ ] Espera contra impulso (RF-681)
- [ ] Dinheiro extra (RF-684)
- [ ] Desisti (RF-685)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-554 — API: Fila e decisão
- PULSO-TASK-332 — Planejar compra no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
