---
card_id: "PULSO-TASK-396"
title: "Tela: Ajustes do painel"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-153"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes do painel

> **Contexto:** Feature PULSO-FEAT-153 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- A nota aberta: `telas/DbNota.dc.html`
- Gasto sem categoria: `telas/DbSemcat.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Conta sem dados não recebe nota nem "Parabéns" (RF-314)
- [ ] Alerta fechado volta se outra categoria atingir o limite ou se o alerta piorar (RF-315)
- [ ] Contagem de metas e saúde financeira usam todas as metas ativas (RF-316)
- [ ] Despesas sem categoria aparecem como "Sem categoria" no gráfico (RF-317)
- [ ] Percentuais sempre no formato brasileiro (66,7%)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-395 — API: Ajustes do painel
- PULSO-TASK-323 — Início no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
