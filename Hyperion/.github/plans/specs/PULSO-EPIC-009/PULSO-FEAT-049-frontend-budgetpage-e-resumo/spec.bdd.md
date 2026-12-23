# Spec BDD — Frontend — BudgetPage e resumo

## Feature: Tela `/budget` com resumo, listas e cópia do mês anterior

### Scenario 1: Carregar o orçamento do mês
Given um usuário autenticado com limites no mês atual
When acessa `/budget`
Then a página chama `GET /orcamentos/status?mes=YYYY-MM` (mês de `dataInicio` do filtro) com `AbortController`
And exibe "Total do orçamento", "Total já gasto", "Restante disponível" e "N% do orçamento utilizado"
And em erro mostra toast com a mensagem da API ou "Erro ao carregar orçamento"
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` › "services/budgetService" › "obtem status e lista com/sem mes" (⚠️ Lacuna: `BudgetPage` e `BudgetSummaryCards` sem teste)

### Scenario 2: Trocar o mês pelo filtro ou pela URL
Given a página aberta
When o usuário aplica outro período em `TransactionFilters` ou abre `/budget?mes=2026-03`
Then o status é recarregado para o mês correspondente
And um `mes` fora do formato `YYYY-MM` na URL é ignorado
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Progresso por categoria
Given categorias com limite e status vindos da API
When a lista é renderizada
Then cada linha mostra ícone, nome (truncado com tooltip), "R$ gasto / R$ limite", percentual e barra limitada a 100%
And a barra fica amarela a partir de 80% e vermelha a partir de 100%, na mesma faixa do alerta (RN-056)
And mostra badge "80%" em `alerta`, "Estourou!" em `estourado` e "+ R$ X" quando `valorRollover > 0`
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` › "define tom da barra baseado no percentual (faixa de alerta em 80% — PRD-09)", "formata percentual inteiro e decimal com vírgula" (⚠️ Lacuna: componentes sem teste)

### Scenario 4: Filtros locais de busca, categoria e tipo
Given o status carregado
When o usuário filtra por texto, por categoria (id ou prefixo de nome) ou pelo tipo `RECEITA`
Then as listas com e sem limite são filtradas no cliente
And com tipo `RECEITA` as listas ficam vazias
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/budgetFilterUtils.test.js` › "budgetFilterUtils" › "filtra por categoria via id e prefixo de nome", "aplica filtros locais por busca, tipo e categoria"

### Scenario 5: Categorias sem limite
Given há categorias de despesa sem orçamento no mês
When a seção "Categorias sem orçamento definido" é exibida
Then cada card tem "Definir limite", que abre o modal com a categoria pré-selecionada
And aparece a dica "Dica: defina limites para todas as categorias e tenha mais controle sobre seus gastos."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Mês vazio e cópia do mês anterior
Given o mês selecionado não tem limites
When a página carrega
Then mostra o empty state "Nenhum limite definido para este mês" com "Usar limites do mês anterior" e "Definir do zero"
And ao copiar com sucesso envia `POST /orcamentos/copiar` (`mesOrigem` = mês anterior `YYYY-MM-01`), mostra "Orçamento copiado com sucesso (N categorias)." e recarrega
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` › "converte período para mês referência e mês anterior"; `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` › "salva, copia e remove orcamento" (⚠️ Lacuna: fluxo da página sem teste)

### Scenario 7: Erros ao copiar
Given o usuário aciona "Usar limites do mês anterior"
When a API responde `404`
Then mostra toast informativo "Nenhum orçamento encontrado no mês anterior."
And em `409` mostra toast de aviso com a mensagem da API; em outros erros, toast de erro ("Erro ao copiar orçamento" se não houver mensagem)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Aviso de orçamento acima da renda (RN-059)
Given o status retorna `resumo.orcamentoExcedeRenda = true`
When o resumo é exibido
Then aparece o aviso "Seu orçamento total (R$ X) excede a renda planejada (R$ Y)." com `role="status"`
- **Evidência:** ⚠️ Lacuna: `BudgetSummaryCards` sem teste
