---
card_id: "PULSO-TASK-557"
title: "Tela: Custos e pós-compra"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-235"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Custos e pós-compra

> **Contexto:** Feature PULSO-FEAT-235 · Épico PULSO-EPIC-010 · site

## 🎨 Protótipo

- Um desejo por dentro: `telas/CpDet.dc.html`
- Depois de comprar: `telas/CpTem.dc.html`
- Desenhos pra compra: `telas/DsCompra.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/PurchasePlanningPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/purchase-planning/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Preços e lojas (RF-679)
- [ ] Custos extras (RF-680)
- [ ] Venda do antigo (RF-683)
- [ ] Custos posteriores (RF-686)
- [ ] Nota e garantia (RF-687)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-556 — API: Custos e pós-compra
- PULSO-TASK-332 — Planejar compra no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
