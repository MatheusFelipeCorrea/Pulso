# Spec BDD — QA — testes de transações

## Feature: O que as suítes unitárias de transações garantem

### Scenario 1: Service de transações — CRUD e resumo
Given a suíte da API com repositórios, notificação, gamificação e insight mockados
When `npm test` roda na API
Then ela verifica paginação, resumo nos modos fluxo/benefício/conta/carteira, criação com tags e streak, edição com troca de tags, 404 em editar/excluir inexistente e rejeição de categoria incompatível
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "transactionService"

### Scenario 2: Exclusão recorrente preserva histórico
Given a suíte do service com mãe e filha recorrentes mockadas
When os casos de `excluirTransacao` com `excluirFuturas=true` rodam
Then garante que filhas ≥ corte são removidas, que a mãe recebe `UNTIL` (ex.: `UNTIL=20260314` para corte em 15/03/2026) e que `excluir` não é chamado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "encerra série recorrente preservando histórico quando excluirFuturas na mãe", "encerra série a partir da data da filha quando excluirFuturas"

### Scenario 3: Job de recorrência
Given o relógio fixado em 10/01/2026
When a suíte do job roda
Then garante criação de filha para MONTHLY/WEEKLY/YEARLY no dia certo, cópia de tags, deduplicação diária e respeito a `UNTIL` e regras desconhecidas
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "recurringTransactions job"

### Scenario 4: Regras de vale × categoria (API e Web)
Given categorias padrão, aliases ("Mercado", "iFood", "Uber") e categorias com `grupoBeneficio`
When as suítes de regras rodam
Then garantem aceitação/rejeição de VA, VR e VT com as mensagens reais, incluindo "VT não vale para alimentação", e que RECEITA, DINHEIRO e TRANSFERENCIA não são validados
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js` › "recursoCategoriaRules"; `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` › "validarRecursoCategoria", "validarTransferencia"

### Scenario 5: Sugestão de categoria, opções de filtro e mapper
Given histórico de descrições, categorias/tags mockadas e transações do Prisma
When as suítes rodam
Then garantem a sugestão por similaridade (e `null` sem correspondência), o formato de `/filtros` (tags reduzidas a `id`, `nome`, `icone`, `cor`) e o DTO (`valor` com 2 casas, `data` ISO, `recursoDestino`, tags achatadas)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categorySuggestionService.test.js` › "categorySuggestionService"; `Codigo/Pulso/api/tests/unit/utils/categorySuggestionUtils.test.js` › "categorySuggestionUtils"; `Codigo/Pulso/api/tests/unit/services/transactionFilterService.test.js` › "transactionFilterService"; `Codigo/Pulso/api/tests/unit/utils/transactionMapper.test.js` › "transactionMapper"

### Scenario 6: Utilitários, hook e serviço HTTP do Web
Given a suíte Vitest do Web
When `npm test` roda no Web
Then garante filtros padrão do mês atual e conversão de datas, RRULE por frequência com `UNTIL`, delegação do hook de opções e as URLs/params de busca, resumo, sugestão, criação, edição e exclusão (incluindo `excluirFuturas` e `dataCorte`)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js` › "transactionFilters"; `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js` › "transactionRecurrence"; `Codigo/Pulso/web/tests/unit/hooks/useTransactionFilterOptions.test.js` › "hooks/useTransactionFilterOptions"; `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "services/transactionService"

### Scenario 7: O que a suíte não garante
Given o conjunto atual de testes
When se busca cobertura de rotas HTTP, componentes React da página e utilitários de saldo/recorrência da API
Then não há testes para `transactionRoutes`/schemas Zod ponta a ponta, `TransactionsPage`, `TransactionFormModal`, `TransactionList`, `TransactionSummaryCards`, `DeleteTransactionModal`, `resourceBalanceUtils.js` e `recurrenceUtils.js`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (verificado por busca em `Codigo/Pulso/api/tests` e `Codigo/Pulso/web/tests`)
