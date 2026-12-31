---
card_id: "PULSO-TASK-346"
title: "Tela: Cartões: cadastro e limite"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-128"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cartões: cadastro e limite

> **Contexto:** Feature PULSO-FEAT-128 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Cartões: `telas/Cartoes.dc.html`
- Novo cartão: `telas/CtNovo.dc.html`
- Nenhum cartão: `telas/CtVazio.dc.html`
- Limite quase cheio: `telas/CtCheio.dc.html`
- Limite estourado: `telas/CtEstourado.dc.html`
- Cartões (celular): `telas/CelCartoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- O cartão é desenhado na cor escolhida, com o limite livre em destaque
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Cadastrar e editar cartão com nome, limite, dia de fechamento e dia de vencimento
- [ ] Ter mais de um cartão e arquivar sem perder o histórico
- [ ] Limite disponível desconta a fatura aberta e as parcelas futuras
- [ ] Identificar o cartão adicional ou quem fez a compra (segunda fase)
- [ ] Mudar fechamento, vencimento ou limite não altera faturas passadas
- [ ] Cartões entram no download dos dados e na exclusão da conta
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-345 — API: Cartões: cadastro e limite
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
