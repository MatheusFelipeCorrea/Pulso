---
card_id: "PULSO-TASK-248"
title: "Estados, responsividade, temas e testes da tela de relatórios"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
  - "QA / Testes"
---

# [TASK] Estados, responsividade, temas e testes da tela de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Acabamento e qualidade da tela.

## ✅ Critérios de Aceite

- **Estados:** skeleton por bloco no carregamento; vazio "Sem movimentações neste período"; erro com "Tentar novamente"
- **Responsivo:** grid de 2 colunas ≥ 1024 px; uma coluna abaixo; tabela de maiores gastos vira lista; sem rolagem horizontal da página
- **Temas:** conferido nos modos claro e escuro (prints no PR)
- **Acessibilidade:** headings por bloco, `aria-label` com resumo textual em cada gráfico, foco visível no filtro e nos botões
- **Placeholders:** nenhum arquivo de 0 bytes em `components/features/reports` (apagar `*.styles.jsx` vazios e `MonthlyReport/` se não forem usados); incluir `'reports'` e `pages/Reports.jsx`, `hooks/useReports.js`, `services/reportService.js` em `web/tests/unit/legacyEmptyFiles.test.js` (EXISTENTE — MODIFICAR)
- **Testes:** `web/tests/unit/pages/reportsPage.test.jsx` (NOVO — CRIAR) com período padrão, troca de período e estados
- `npx vitest run`, `npm run lint` (0 erros) e `npm run build` verdes

## 📋 Resumo

### ⏳ Pendente
- Tudo
