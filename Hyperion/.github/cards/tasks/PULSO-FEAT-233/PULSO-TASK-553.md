---
card_id: "PULSO-TASK-553"
title: "Tela: Comprar de verdade"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-233"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Comprar de verdade

> **Contexto:** Feature PULSO-FEAT-233 · Épico PULSO-EPIC-010 · site

## 🎨 Protótipo

- Comprei usando a meta: `telas/CpMeta.dc.html`
- Comprei no cartão: `telas/CpCom.dc.html`
- Depois de comprar: `telas/CpTem.dc.html`
- Comprei (celular): `telas/CelCpC.dc.html`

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

- [ ] Preço, forma e parcelas (RF-670)
- [ ] Desfazer compra (RF-675)
- [ ] Parcelas no cartão (RF-682)
- [ ] Arrependimento e devolução (RF-688)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-552 — API: Comprar de verdade
- PULSO-TASK-332 — Planejar compra no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
