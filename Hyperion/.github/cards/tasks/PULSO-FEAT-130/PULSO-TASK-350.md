---
card_id: "PULSO-TASK-350"
title: "Tela: Faturas: fechamento, pagamento e conferência"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-130"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Faturas: fechamento, pagamento e conferência

> **Contexto:** Feature PULSO-FEAT-130 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Fatura: `telas/CtFatura.dc.html`
- Pagar só uma parte: `telas/CtPagar.dc.html`
- Conferir com o banco: `telas/CtConferir.dc.html`
- Fatura atrasada: `telas/CtAtrasada.dc.html`
- Fatura vazia: `telas/CtFvazia.dc.html`
- Fatura (celular): `telas/CelCtFatura.dc.html`
- Pagar fatura (celular): `telas/CelCtPagar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- A conferência marca compra por compra e mostra a diferença para o banco
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Compra no dia do fechamento cai na fatura seguinte
- [ ] Pagar debita o recurso escolhido sem contar o gasto de novo
- [ ] Pagamento parcial leva o restante adiante, com juros digitados
- [ ] Conferir marcando compras e comparando com o total do banco
- [ ] Antecipar parcelas (segunda fase)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-349 — API: Faturas: fechamento, pagamento e conferência
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
