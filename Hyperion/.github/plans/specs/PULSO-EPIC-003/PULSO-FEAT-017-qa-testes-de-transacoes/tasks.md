# Tasks — QA — testes de transações

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-036 | QA — testes unitários de transações | Suítes Jest da API (service, filtros, job de recorrência, regras de vale, sugestão de categoria, mapper) e Vitest do Web (filtros, validação, RRULE, hook de opções, serviço HTTP). | Testes | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/api/tests/unit/services/transactionFilterService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js`, `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js`, `Codigo/Pulso/api/tests/unit/services/categorySuggestionService.test.js`, `Codigo/Pulso/api/tests/unit/utils/transactionMapper.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js`, `Codigo/Pulso/web/tests/unit/hooks/useTransactionFilterOptions.test.js`, `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/categorySuggestionService.test.js`, `Codigo/Pulso/api/tests/unit/utils/categorySuggestionUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/transactionFilterService.test.js`, `Codigo/Pulso/api/tests/unit/utils/transactionMapper.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js`, `Codigo/Pulso/web/tests/unit/hooks/useTransactionFilterOptions.test.js`, `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- Os testes de `transactionService` mockam `recursoCategoriaRules`, `transactionMapper` e o Prisma; nenhuma suíte exercita a regra de vale integrada ao service nem o banco.
- Nenhum teste cobre os bugs identificados nas specs PULSO-FEAT-014/015 (filha de transferência recorrente sem `recursoDestino`, mãe com data futura gerando filha duplicada).
- Execução e cobertura não foram verificadas nesta spec (restrição de não rodar testes).
