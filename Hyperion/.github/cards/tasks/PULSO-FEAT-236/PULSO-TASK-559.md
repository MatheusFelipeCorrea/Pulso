---
card_id: "PULSO-TASK-559"
title: "Tela: Planejamento de compra fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-236"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejamento de compra fase 2

> **Contexto:** Feature PULSO-FEAT-236 · Épico PULSO-EPIC-010 · site

## 🎨 Protótipo

- Planejar compra: `telas/Compras.dc.html`
- Depois de comprar: `telas/CpTem.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/PurchasePlanningPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/purchase-planning/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A lista de presentes já vem com as datas e o que falta comprar
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Lista compartilhada (RF-689)
- [ ] Presentes (RF-690)
- [ ] Época boa (RF-691)
- [ ] Conjuntos (RF-692)
- [ ] Valeu a pena (RF-693)
- [ ] Horas de trabalho (RF-694)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-558 — API: Planejamento de compra fase 2
- PULSO-TASK-332 — Planejar compra no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
