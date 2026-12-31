---
card_id: "PULSO-TASK-412"
title: "Tela: Lançar mais rápido e sem erro"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-161"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lançar mais rápido e sem erro

> **Contexto:** Feature PULSO-FEAT-161 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- Nova transação: `telas/Janela.dc.html`
- Parece repetido: `telas/TrDup.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transactions/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transactionService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O desfazer aparece no aviso, logo depois da ação
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Duplicar lançamento (RF-334)
- [ ] Desfazer exclusão (RF-336)
- [ ] Salvar e adicionar outra, lembrando o último recurso (RF-340)
- [ ] Aviso de possível duplicado (RF-345)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-411 — API: Lançar mais rápido e sem erro
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
