---
card_id: "PULSO-TASK-475"
title: "Tela: Novas análises"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-193"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Novas análises

> **Contexto:** Feature PULSO-FEAT-193 · Épico PULSO-EPIC-018 · site

## 🎨 Protótipo

- Relatórios: `telas/Relatorios.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ReportsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/reports/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Tela única, sem abas: o exportar leva a tela inteira
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Categorias por mês (RF-458)
- [ ] Onde mais gasta (RF-459)
- [ ] Fixos x variáveis (RF-460)
- [ ] Patrimônio (RF-461)
- [ ] Taxa de poupança (RF-467)
- [ ] Orçado x gasto (RF-468)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-474 — API: Novas análises
- PULSO-TASK-329 — Relatórios no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
