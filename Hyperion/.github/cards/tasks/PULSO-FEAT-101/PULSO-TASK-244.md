---
card_id: "PULSO-TASK-244"
title: "Serviço, hook e seletor de período da tela de relatórios"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
---

# [TASK] Serviço, hook e seletor de período da tela de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Esqueleto da página: busca de dados, estado do período e cabeçalho.

## 🛠️ Implementação

### `web/src/services/reportService.js` (EXISTENTE, vazio — MODIFICAR)
Seguir padrão de: `web/src/services/dashboardService.js`
- `obterResumo(params, { signal })`, `obterAnaliseCategoria(categoriaId, params, { signal })`, `listarTransacoesExportacao(params, { signal })`

### `web/src/hooks/useReports.js` (EXISTENTE, vazio — MODIFICAR)
- Estado `{ periodo, mes, ano }` (padrão: `mes` atual), carregamento, erro, `recarregar`; cancela a requisição anterior ao trocar o período (`AbortController`)

### `web/src/components/features/reports/ReportPeriodFilter.jsx` (NOVO — CRIAR)
- Dropdown "Mês específico (Dezembro/2026)" com navegação de mês e opções "Últimos 3 meses", "Últimos 6 meses", "Últimos 12 meses" e "Ano"
- Reaproveitar o seletor de mês já usado no Calendário/Transações quando possível

### `web/src/pages/Reports.jsx` (EXISTENTE, vazio — MODIFICAR)
- Cabeçalho "Relatórios" + "Analise sua evolução financeira" + filtro; grid dos blocos

### `web/src/styles/reports.css` (NOVO — CRIAR) e import em `main.jsx`

## ✅ Critérios de Aceite

- Abrir `/reports` mostra o mês atual
- Trocar período dispara uma única requisição e atualiza todos os blocos
- O período fica na URL (`?periodo=3m&mes=2026-12`) para recarregar/compartilhar

## 📋 Resumo

### ✅ Concluído
- `reportService` (3 chamadas com `signal`), hook `useReports` (filtro na URL, cancelamento da requisição anterior, `recarregar`) e `reports.css`
- Filtro `ReportPeriodFilter`: abas Mês/3M/6M/12M/Ano, setas de navegação e grade de meses/anos (em vez do dropdown previsto, após feedback de UX do PO)
- Página criada como `pages/ReportsPage.jsx` (o `Reports.jsx` vazio foi removido) e registrada em `App.jsx`

### ⏳ Pendente
- Nada
