# Tasks — QA — testes de divisão de despesas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-128 | QA — testes de divisão de despesas | 4 suítes Jest na API (utils de centavos, mapper, service com 26 casos e job de limpeza) e 1 suíte Vitest no Web (helpers de rateio e de exibição). | Testes | `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js`, `Codigo/Pulso/api/tests/unit/utils/expenseSplitMapper.test.js`, `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/expenseSplitCleanupJob.test.js`, `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/expenseSplitMapper.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto (sem teste para despagar bloqueado nem pagamento duplicado) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto (vencimento padrão +2 dias sem teste) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/jobs/expenseSplitCleanupJob.test.js` | ⚠️ parcial (filtro de data do repository sem teste) |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- Nenhuma em relação aos arquivos prometidos pela task (todos existem). A matriz, porém, não inclui testes de segurança (auth e isolamento por usuário), de schemas Zod nem de componentes React.
