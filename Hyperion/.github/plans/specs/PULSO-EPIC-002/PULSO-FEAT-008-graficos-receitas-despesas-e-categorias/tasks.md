# Tasks — Gráficos receitas/despesas e categorias

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-017 | Frontend — gráficos Recharts e seletor de mês | `DashboardIncomeExpenseChart` (AreaChart com série completa/semanal, `CHART_THEME` via `useTheme`, setas + `MonthPicker`, `currentDashboardPeriodo`) e `DashboardCategoryDonut` (donut SVG próprio, top 5 + "Outros", legenda interativa, estados vazios). | Web | `Codigo/Pulso/web/src/components/features/dashboard/DashboardIncomeExpenseChart.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/DashboardCategoryDonut.jsx`, `Codigo/Pulso/web/src/utils/transactionRecurrence.js`, `Codigo/Pulso/web/src/design-system/components/pickers/MonthPicker/MonthPicker.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js` | ⚠️ parcial (só conversões de período) |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |

## Divergências entre card e código
- Card/feature citam "Pie/Donut chart" Recharts; o donut é um SVG próprio (Recharts só no gráfico de área).
- Link do gráfico: card pede "Ver transações"; o código mostra "Ver relatório" (destino `/transactions`).
- O donut tem link "Ver todas categorias" para `/budget`, não previsto no card.
