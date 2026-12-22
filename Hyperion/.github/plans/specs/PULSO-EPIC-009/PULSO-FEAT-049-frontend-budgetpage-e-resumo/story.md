# Frontend — BudgetPage e resumo

- **Card:** PULSO-FEAT-049 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-110 · RF-114 · RN-059

## User Story
Como usuário autenticado, quero abrir a tela "Orçamento Mensal", escolher o mês e ver totais, progresso por categoria e categorias ainda sem limite, para saber rapidamente quanto ainda posso gastar.

## Critérios de Aceite (alto nível)
- [x] Rota `/budget` dentro de `ProtectedRoute` + `MainLayout`; título "Orçamento Mensal" em `appRoutes.js`.
- [x] Filtro de período com `TransactionFilters`; o mês vem de `dataInicio` e pode ser inicializado por `?mes=YYYY-MM` na URL.
- [x] `BudgetSummaryCards`: total, gasto, restante, barra de % e aviso RN-059 quando `orcamentoExcedeRenda`.
- [x] `BudgetCategoryList`/`BudgetCategoryItem`: barra, valores, % e badges "80%", "Estourou!" e rollover.
- [x] `BudgetCategoriesWithoutLimit` com botão "Definir limite" que abre o modal com a categoria pré-selecionada.
- [x] Empty state com "Usar limites do mês anterior" (copiar) e "Definir do zero".
- [x] Widget `DashboardBudgetAlerts` no dashboard com link para `/budget`.
- [ ] Ação de copiar fora do empty state: não existe (só aparece quando o mês não tem limites).

## Fora de Escopo
- Modal de edição de limites e CSS (PULSO-FEAT-050).
- Regras de cálculo do status (PULSO-FEAT-047).
