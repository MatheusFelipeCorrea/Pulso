---
card_id: "PULSO-FEAT-129"
title: "Compras e parcelas"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-022"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Compras e parcelas

> **Contexto:** Épico PULSO-EPIC-022 · Fase 1 · RF-162 · RF-163 · RF-228 · RF-229 · RF-231 · RF-243 · RF-247

## 📝 Descrição

Como usuário, eu quero registrar compras à vista e parceladas e corrigir quando precisar.

## ✅ Critérios de aceite

- [ ] Parcelas futuras geradas sozinhas, com os centavos somando o valor total
- [ ] Cadastrar parcelamento em andamento a partir da parcela atual
- [ ] Editar, cancelar e estornar, avisando o que muda nas parcelas
- [ ] Mover uma compra para outra fatura
- [ ] Compra em moeda estrangeira (segunda fase)
- [ ] Filtrar e buscar por cartão em Transações e Relatórios, inclusive na exportação

## 🎨 Protótipo

- Nova compra parcelada e dividida: `telas/CtCompra.dc.html`
- Nova compra (celular): `telas/CelCtCompra.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-347 — API: Compras e parcelas
- PULSO-TASK-348 — Tela: Compras e parcelas
