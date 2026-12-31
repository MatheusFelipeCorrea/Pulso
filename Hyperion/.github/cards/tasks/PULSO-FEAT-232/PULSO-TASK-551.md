---
card_id: "PULSO-TASK-551"
title: "Tela: Ajustes do planejamento de compra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-232"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes do planejamento de compra

> **Contexto:** Feature PULSO-FEAT-232 · Épico PULSO-EPIC-010 · site

## 🎨 Protótipo

- Um desejo por dentro: `telas/CpDet.dc.html`
- Planejar compra: `telas/Compras.dc.html`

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

- [ ] Alerta correto (RF-669)
- [ ] Sobra média correta (RF-671)
- [ ] Sem renda não é saudável (RF-672)
- [ ] Juros e desconto (RF-673)
- [ ] Dinheiro da meta (RF-674)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-550 — API: Ajustes do planejamento de compra
- PULSO-TASK-332 — Planejar compra no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
