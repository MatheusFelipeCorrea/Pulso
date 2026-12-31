---
card_id: "PULSO-TASK-352"
title: "Tela: Planejamento: próximas faturas, meta e alertas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-131"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejamento: próximas faturas, meta e alertas

> **Contexto:** Feature PULSO-FEAT-131 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Planejamento: `telas/CtPlano.dc.html`
- Planejamento (celular): `telas/CelCtPlano.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- O gráfico das faturas mostra onde cada parcelamento acaba
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Gráfico das próximas 12 faturas e fim de cada parcelamento
- [ ] Meta de gasto por fatura
- [ ] Vencimento no calendário financeiro
- [ ] Alertas de fechamento, vencimento, limite e meta
- [ ] Melhor dia de compra
- [ ] Renda do mês comprometida com faturas, inclusive nos insights
- [ ] Qual cartão dá mais prazo hoje (segunda fase)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-351 — API: Planejamento: próximas faturas, meta e alertas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
