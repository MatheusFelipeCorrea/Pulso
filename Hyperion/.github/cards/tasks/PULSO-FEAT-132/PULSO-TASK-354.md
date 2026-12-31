---
card_id: "PULSO-TASK-354"
title: "Tela: Compra dividida com outras pessoas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-132"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Compra dividida com outras pessoas

> **Contexto:** Feature PULSO-FEAT-132 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Nova compra parcelada e dividida: `telas/CtCompra.dc.html`
- Emprestei o cartão: `telas/DdCar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Escolher as pessoas e o valor de cada uma
- [ ] Cada parcela gera a cobrança correspondente em Dívidas
- [ ] Cancelar ou estornar a compra ajusta as cobranças em aberto
- [ ] A parte dos outros não conta como gasto meu
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-353 — API: Compra dividida com outras pessoas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
