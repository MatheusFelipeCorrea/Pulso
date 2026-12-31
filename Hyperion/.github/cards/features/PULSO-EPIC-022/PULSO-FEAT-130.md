---
card_id: "PULSO-FEAT-130"
title: "Faturas: fechamento, pagamento e conferência"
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

# [FEATURE] Faturas: fechamento, pagamento e conferência

> **Contexto:** Épico PULSO-EPIC-022 · Fase 1 · RF-164 · RF-167 · RF-234 · RF-235 · RF-240

## 📝 Descrição

Como usuário, eu quero acompanhar, conferir e pagar cada fatura.

## ✅ Critérios de aceite

- [ ] Compra no dia do fechamento cai na fatura seguinte
- [ ] Pagar debita o recurso escolhido sem contar o gasto de novo
- [ ] Pagamento parcial leva o restante adiante, com juros digitados
- [ ] Conferir marcando compras e comparando com o total do banco
- [ ] Antecipar parcelas (segunda fase)

## 🎨 Protótipo

- Fatura: `telas/CtFatura.dc.html`
- Pagar só uma parte: `telas/CtPagar.dc.html`
- Conferir com o banco: `telas/CtConferir.dc.html`
- Fatura atrasada: `telas/CtAtrasada.dc.html`
- Fatura vazia: `telas/CtFvazia.dc.html`
- Fatura (celular): `telas/CelCtFatura.dc.html`
- Pagar fatura (celular): `telas/CelCtPagar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-349 — API: Faturas: fechamento, pagamento e conferência
- PULSO-TASK-350 — Tela: Faturas: fechamento, pagamento e conferência
