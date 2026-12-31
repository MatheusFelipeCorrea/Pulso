---
card_id: "PULSO-TASK-511"
title: "Tela: Repetição e sobra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-212"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Repetição e sobra

> **Contexto:** Feature PULSO-FEAT-212 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Dia 1, dezembro fechou: `telas/OrVira.dc.html`
- Fechar dezembro e arrumar janeiro: `telas/OrFe.dc.html`
- Deixar janeiro pronto antes: `telas/OrFe0.dc.html`
- Arrumar janeiro (celular): `telas/CelOrF.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/BudgetPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/budget/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/budgetService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Repetição configurável, desligada por padrão (RF-554)
- [ ] Escolher categorias (RF-566)
- [ ] Destino da sobra (RF-570)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-510 — API: Repetição e sobra
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
