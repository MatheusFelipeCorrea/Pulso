---
card_id: "PULSO-TASK-525"
title: "Tela: Cobrança"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-219"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cobrança

> **Contexto:** Feature PULSO-FEAT-219 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- Cobrar com Pix: `telas/DvC.dc.html`
- Perdoar: `telas/DvP.dc.html`
- Recebi, ou deixar pra lá: `telas/DvR.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ExpenseSplitPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/expense-split/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Mensagem pronta (RF-594)
- [ ] Pix copia e cola (RF-595)
- [ ] Perdoar valor (RF-601)
- [ ] Vencimento e atraso (RF-603)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-524 — API: Cobrança
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
