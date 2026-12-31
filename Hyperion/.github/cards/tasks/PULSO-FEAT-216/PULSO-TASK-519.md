---
card_id: "PULSO-TASK-519"
title: "Tela: Ajustes da divisão"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-216"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes da divisão

> **Contexto:** Feature PULSO-FEAT-216 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- Dividir em partes: `telas/DvM.dc.html`
- Rachar rápido: `telas/DvN.dc.html`
- Pessoas e turmas: `telas/DvG.dc.html`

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

- [ ] Não cobrar a si mesmo (RF-583)
- [ ] Pagador entra como participante (RF-584)
- [ ] Parte própria zero (RF-585)
- [ ] Quanto falta (RF-586)
- [ ] Guardar categoria (RF-587)
- [ ] Observação no formulário (RF-589)
- [ ] Remover o texto sobre valores negativos da prévia
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-518 — API: Ajustes da divisão
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
