---
card_id: "PULSO-FEAT-128"
title: "Cartões: cadastro e limite"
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

# [FEATURE] Cartões: cadastro e limite

> **Contexto:** Épico PULSO-EPIC-022 · Fase 1 · RF-161 · RF-165 · RF-230 · RF-244 · RF-248 · RF-249

## 📝 Descrição

Como usuário, eu quero cadastrar meus cartões e ver o limite disponível.

## ✅ Critérios de aceite

- [ ] Cadastrar e editar cartão com nome, limite, dia de fechamento e dia de vencimento
- [ ] Ter mais de um cartão e arquivar sem perder o histórico
- [ ] Limite disponível desconta a fatura aberta e as parcelas futuras
- [ ] Identificar o cartão adicional ou quem fez a compra (segunda fase)
- [ ] Mudar fechamento, vencimento ou limite não altera faturas passadas
- [ ] Cartões entram no download dos dados e na exclusão da conta

## 🎨 Protótipo

- Cartões: `telas/Cartoes.dc.html`
- Novo cartão: `telas/CtNovo.dc.html`
- Nenhum cartão: `telas/CtVazio.dc.html`
- Limite quase cheio: `telas/CtCheio.dc.html`
- Limite estourado: `telas/CtEstourado.dc.html`
- Cartões (celular): `telas/CelCartoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-345 — API: Cartões: cadastro e limite
- PULSO-TASK-346 — Tela: Cartões: cadastro e limite
