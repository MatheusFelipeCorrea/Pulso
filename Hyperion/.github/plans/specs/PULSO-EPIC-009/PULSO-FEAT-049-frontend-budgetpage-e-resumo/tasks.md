# Tasks — Frontend — BudgetPage e resumo

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-101 | Frontend — BudgetPage e client HTTP | Página com filtros (`TransactionFilters`, `?mes=` da URL), carga de status com cancelamento, salvar via modal, copiar mês anterior com toasts por status; client HTTP (status, listar, salvar, copiar, remover); rota `/budget` e título. | Web | `Codigo/Pulso/web/src/pages/BudgetPage.jsx`, `Codigo/Pulso/web/src/services/budgetService.js`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/config/appRoutes.js` |
| PULSO-TASK-102 | Frontend — cards de resumo e listas | Cards de resumo com barra e aviso RN-059, lista e item de categoria com badges, seção de categorias sem limite com CTA, widget de alertas no dashboard e filtro local de categorias. | Web | `Codigo/Pulso/web/src/components/features/budget/BudgetSummaryCards.jsx`, `Codigo/Pulso/web/src/components/features/budget/BudgetCategoryList.jsx`, `Codigo/Pulso/web/src/components/features/budget/BudgetCategoryItem.jsx`, `Codigo/Pulso/web/src/components/features/budget/BudgetCategoriesWithoutLimit.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/DashboardBudgetAlerts.jsx`, `Codigo/Pulso/web/src/utils/budgetFilterUtils.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` | ⚠️ parcial (só o client HTTP) |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` | ⚠️ parcial (só utilitários) |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/budgetFilterUtils.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js`, `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` | ⚠️ parcial |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~A barra do item fica amarela a partir de **70%** (`barToneFromPercentual`), enquanto o status/badge de alerta começa em 80% (RN-056).~~ ✅ Corrigido em PULSO-TASK-205
- "Copiar do mês anterior" só existe no empty state; com o mês já preenchido não há ação de cópia.
- O filtro é por intervalo de datas, mas a página usa só o mês de `dataInicio`; o `?mes=` da URL é lido, porém a URL não é atualizada ao filtrar.
- A seção "Categorias sem limite" e a dica continuam visíveis mesmo no empty state, e a dica usa a lista não filtrada.
- O card cita "ordenar por %" na lista: a ordenação vem pronta da API, o componente não ordena.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-205 (PRD-09) — Disparar o alerta de orçamento após a transação e alinhar a tela — ✅ corrigido: `barToneFromPercentual` passou a usar a faixa de 80% (amarelo) e 100% (vermelho), igual ao alerta.
