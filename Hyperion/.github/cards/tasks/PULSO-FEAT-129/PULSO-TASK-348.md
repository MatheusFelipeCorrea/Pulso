---
card_id: "PULSO-TASK-348"
title: "Tela: Compras e parcelas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-129"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Compras e parcelas

> **Contexto:** Feature PULSO-FEAT-129 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Nova compra parcelada e dividida: `telas/CtCompra.dc.html`
- Nova compra (celular): `telas/CelCtCompra.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- Compra e divisão com outras pessoas ficam na mesma janela
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Parcelas futuras geradas sozinhas, com os centavos somando o valor total
- [ ] Cadastrar parcelamento em andamento a partir da parcela atual
- [ ] Editar, cancelar e estornar, avisando o que muda nas parcelas
- [ ] Mover uma compra para outra fatura
- [ ] Compra em moeda estrangeira (segunda fase)
- [ ] Filtrar e buscar por cartão em Transações e Relatórios, inclusive na exportação
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-347 — API: Compras e parcelas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
