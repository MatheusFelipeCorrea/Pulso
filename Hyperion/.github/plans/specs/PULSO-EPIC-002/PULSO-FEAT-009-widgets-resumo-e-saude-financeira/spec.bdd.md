# Spec BDD — Widgets resumo e saúde financeira

## Feature: Widgets complementares do dashboard

### Scenario 1: Últimas transações do mês
Given `ultimasTransacoes[]` do mês selecionado (até 25, vindas de `listarPorUsuario` com `limite: 25`)
When o card "Últimas transações" renderiza
Then cada item mostra título (descrição, ou "Transferência entre contas", ou nome da categoria), data `dd/MM/yyyy`, tipo e categoria
And o valor aparece como "+R$" para receita, "−R$" para despesa e sem sinal para transferência
And o link "Ver todas as transações" leva a `/transactions`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Alertas de orçamento ≥80%
Given categorias de orçamento do mês com `percentualUsado` 85 e 120
When o dashboard renderiza
Then o backend inclui em `alertasOrcamento` apenas categorias com `percentualUsado >= 80`
And o banner "Orçamento do mês" mostra "1 categoria estourou o limite este mês"
And o card de 120% recebe destaque `is-over` e o de 85% `is-warn`, com barra limitada a 100%
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` › "formata status de alerta com excesso em reais", "resolve gasto a partir de limite e percentual" (⚠️ parcial: filtro ≥80% do backend e componente sem teste)

### Scenario 3: Dispensar alertas por mês
Given o banner de alertas visível no período `2026-08`
When o usuário clica em "Fechar alertas de orçamento"
Then o banner some e a dispensa é salva em `localStorage` (`pulso:dashboard:budget-alerts-dismissed`) só para `2026-08`
And sem alertas o banner não é renderizado
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Metas ativas
Given o usuário com metas ATIVAS
When o card "Metas ativas" renderiza
Then mostra até 4 metas (ordenadas por prazo) com ícone, prazo, % (0–100), barra de progresso e "R$ atual de R$ alvo"
And cada card e o link "Ver todas as metas" levam a `/goals`
And sem metas exibe "Nenhuma meta ativa. Crie uma em Metas Financeiras."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Score de saúde financeira
Given receitas ≥ despesas, despesas ≤ 70% das receitas, nenhuma categoria estourada e progresso médio das metas ≥ 30%
When `calcularSaudeFinanceira` roda
Then o score é 45 + 25 + 10 + 15 + 10 = 100 (limitado a 0–100), label "Excelente"
And a mensagem é "Parabéns! Sua saúde financeira está excelente."
And o widget mostra o gauge, "3 de 3 indicadores positivos" e o checklist
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Score baixo com orçamento estourado
Given despesas maiores que receitas e 2 categorias com `percentualUsado >= 100`
When `calcularSaudeFinanceira` roda
Then o score é 45 − 10 = 35, label "Atenção"
And o checklist mostra "Despesas superaram receitas neste mês" e "2 categoria(s) acima do limite de orçamento"
And sem metas ativas, o item de metas fica ok com "Crie metas para acompanhar objetivos financeiros"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Mesmo limite de metas no score e no checklist (PRD-15)
Given metas ativas com progresso médio de 25%
When `calcularSaudeFinanceira` roda
Then o score não recebe o bônus de metas
And o item "metas" do checklist não fica ok
And com progresso médio de 30% o score recebe o bônus e o item fica ok
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js`
