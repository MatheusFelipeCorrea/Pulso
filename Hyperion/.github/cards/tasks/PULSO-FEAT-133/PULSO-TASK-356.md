---
card_id: "PULSO-TASK-356"
title: "Tela: Assinaturas e custo do cartão"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-133"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Assinaturas e custo do cartão

> **Contexto:** Feature PULSO-FEAT-133 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Cartões: `telas/Cartoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- Aba Assinaturas em Cartões: total por mês e por ano, e o que daria para cortar
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Assinatura aparece todo mês para confirmar, nada é lançado sozinho (primeira fase)
- [ ] Total de assinaturas por mês e por ano
- [ ] Anuidade, juros e IOF separados, com o custo anual
- [ ] Cashback e pontos anotados à mão
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-355 — API: Assinaturas e custo do cartão
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
