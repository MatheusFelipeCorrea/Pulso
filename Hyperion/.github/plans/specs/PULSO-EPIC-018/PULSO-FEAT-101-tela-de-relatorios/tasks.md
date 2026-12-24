# Tasks — Tela de Relatórios (/reports)

## From Spec

| # | Scenario | Task | Layer | Complexity | Card |
|---|----------|------|-------|------------|------|
| 1 | 1, 4, 5, 6, 7, 7b, 8 | Serviço, hook `useReports` (filtro na URL, AbortController) e seletor de período | Service/Hook/UI | Medium | PULSO-TASK-244 |
| 2 | 2, 3, 13, 17 | Blocos: comparativo, receitas x despesas e gastos por recurso | UI | Medium | PULSO-TASK-245 |
| 3 | 11, 14 | Blocos: evolução do saldo e maiores gastos (link para Transações) | UI | Medium | PULSO-TASK-246 |
| 4 | 12, 15 | Blocos: métricas rápidas e análise por categoria | UI | Medium | PULSO-TASK-247 |
| 5 | 9, 10, 16, 18, 19 | Estados (vazio/erro/carregando), responsivo, temas, acessibilidade, link do Dashboard e testes | UI/QA | Medium | PULSO-TASK-248 |

## Implementation Order
1. Utilitários (`reportUtils`) e serviço
2. Hook `useReports`
3. Filtro de período
4. Blocos (cards, gráficos, listas) e `ReportSection`
5. Página `ReportsPage` e estilos (`reports.css`)
6. Testes Vitest e verificação visual
