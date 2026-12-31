---
card_id: "PULSO-TASK-515"
title: "Tela: Planejar melhor"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-214"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejar melhor

> **Contexto:** Feature PULSO-FEAT-214 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Ajustar limites: `telas/Limites.dc.html`
- Teto do mês: `telas/OrTe.dc.html`
- Mover limite, só nesse mês: `telas/OrMv.dc.html`
- Fechar dezembro e arrumar janeiro: `telas/OrFe.dc.html`
- Mover limite (celular): `telas/CelOrV.dc.html`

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

- [ ] Sugestão pelo histórico (RF-560)
- [ ] Teto geral (RF-562)
- [ ] Mover saldo (RF-563)
- [ ] Fechamento (RF-569)
- [ ] Histórico por categoria (RF-572)
- [ ] Ignorar gasto pontual (RF-573)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-514 — API: Planejar melhor
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
