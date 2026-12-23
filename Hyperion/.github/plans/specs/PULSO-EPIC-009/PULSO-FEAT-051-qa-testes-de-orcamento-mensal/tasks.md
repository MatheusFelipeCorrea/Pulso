# Tasks — QA — testes de orçamento mensal

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-104 | QA — testes unitários de orçamento | 4 suítes Jest na API (service, rollover, mapper, job) e 3 suítes Vitest no web (client HTTP, utilitários de mês e de filtro), todas com dependências mockadas. | Testes | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js`, `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js`, `Codigo/Pulso/api/tests/unit/jobs/budgetAlertJob.test.js`, `Codigo/Pulso/web/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/budgetFilterUtils.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/budgetAlertJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/registry.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/budgetFilterUtils.test.js` | ⚠️ parcial (payload do teste fora do contrato real) |

## Divergências entre card e código
- Fora da matriz do card e sem nenhum teste: `budgetRepository` (incluindo `calcularGastosPorCategoria` e o rollover em `copiarParaMes`), `budgetController`/`budgetRoutes`/`budgetSchemas`, `userSyncService`/`syncController`, `cronController`, o atalho `skipped` de `verificarLimitesUsuarioENotificar` e todos os componentes/páginas React do módulo.
- ~~O teste do client web usa `limite` em vez de `limiteValor` e `mesReferencia` no formato `YYYY-MM`, diferente do contrato da API.~~ ✅ Corrigido em PULSO-TASK-228.
- Sem cenário de fronteira para alertas (79% não notifica) nem para o arredondamento do percentual usado nos alertas.
