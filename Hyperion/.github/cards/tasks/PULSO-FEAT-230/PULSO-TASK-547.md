---
card_id: "PULSO-TASK-547"
title: "Tela: Cobrança e cartão emprestado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-230"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cobrança e cartão emprestado

> **Contexto:** Feature PULSO-FEAT-230 · Épico PULSO-EPIC-012 · site

## 🎨 Protótipo

- Emprestei o cartão: `telas/DdCar.dc.html`
- Emprestar, com aviso: `telas/DdNov.dc.html`
- Cobrar com Pix: `telas/DvC.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DebtsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/debts/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/debtService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Mensagem e Pix (RF-651)
- [ ] Cartão emprestado (RF-654)
- [ ] Data prometida (RF-655)
- [ ] Aviso antes de emprestar de novo (RF-659)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-546 — API: Cobrança e cartão emprestado
- PULSO-TASK-335 — Dívidas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
