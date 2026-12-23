# Tasks — Transferências entre recursos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-030 | Transferências — backend e formulário | Branch `TRANSFERENCIA` em criar/editar (origem ≠ destino, sem categoria, limpeza cruzada de campos na conversão), notificação `TRANSFERENCIA_REGISTRADA`, exclusão dos totais em `montarResumo`, saldo por recurso com débito/crédito; no front, toggle, selects de origem/destino e `validarTransferencia`. | API / Banco / Web | `Codigo/Pulso/api/src/services/transactionService.js`, `Codigo/Pulso/api/src/schemas/transactionSchemas.js`, `Codigo/Pulso/api/src/utils/resourceBalanceUtils.js`, `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/web/src/components/features/transactions/TransactionFormModal.jsx`, `Codigo/Pulso/web/src/components/features/transactions/TransactionList.jsx`, `Codigo/Pulso/web/src/utils/transactionValidation.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/api/tests/unit/utils/transactionMapper.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` | ⚠️ parcial |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~O formulário permite marcar "Repetir automaticamente" em uma transferência, e a API aceita, mas o job `runRecurringTransactions` cria as filhas **sem** `recursoDestino` — gerando TRANSFERENCIA sem destino (dado inconsistente, saldo só debitado na origem).~~ ✅ Corrigido em PULSO-TASK-184: o job copia `recursoDestino` da mãe.
- No `PATCH`, o service só exige `recursoDestino` quando o tipo final é TRANSFERENCIA; o schema de edição não tem o `superRefine` da criação, então a mensagem "obrigatório" não aparece na edição (cai em "deve ser diferente").

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-184 (BUG-04) — Copiar o recurso de destino nas transferências recorrentes — ✅ corrigido: o job `runRecurringTransactions` passa a gravar `recursoDestino` da mãe nas filhas (nulo para receita/despesa); Scenario 8 coberto.
