---
card_id: "PULSO-TASK-529"
title: "Tela: Divisão fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-221"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Divisão fase 2

> **Contexto:** Feature PULSO-FEAT-221 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- Por item, com serviço: `telas/DvI.dc.html`
- Dividir em partes: `telas/DvM.dc.html`
- Por item (celular): `telas/CelDvI.dc.html`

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

- [ ] Por itens (RF-608)
- [ ] Gorjeta (RF-609)
- [ ] Repetição (RF-610)
- [ ] Link sem conta (RF-611)
- [ ] Comprovante (RF-612)
- [ ] Moeda estrangeira (RF-613)
- [ ] Usuários Pulso (RF-614)
- [ ] Arredondar (RF-615)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-528 — API: Divisão fase 2
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
