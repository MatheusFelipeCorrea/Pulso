# Tasks — Pagamentos parciais, quitar e reabrir

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-131 | Backend — debtBalanceUtils | `roundMoney`, `calcSaldoFromPagamentos`, `calcSaldoDivida`, `estaTotalmentePaga` e `isDividaQuitada`; reaproveitados pela divisão de despesas. | API | `Codigo/Pulso/api/src/utils/debtBalanceUtils.js` |
| PULSO-TASK-133 | Backend — pagamentos e sincronizarQuitacao | `registrarPagamento` (valor > 0, ≤ restante, data ≤ hoje), `excluirPagamento` (busca escopada ao usuário) e `sincronizarQuitacao` (quita ao zerar, reabre ao voltar saldo). | API | `Codigo/Pulso/api/src/services/debtService.js`, `Codigo/Pulso/api/src/repositories/debtRepository.js`, `Codigo/Pulso/api/src/routes/debtRoutes.js` |
| PULSO-TASK-134 | Backend — quitar, reabrir e excluir | `quitarDivida` registra pagamento do restante; `reabrirDivida` bloqueia dívida coberta por pagamentos; `excluirDivida` bloqueia quitada (mensagem dos 180 dias). | API | `Codigo/Pulso/api/src/services/debtService.js`, `Codigo/Pulso/api/src/controllers/debtController.js`, `Codigo/Pulso/api/src/schemas/debtSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ⚠️ parcial |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ⚠️ parcial |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

`debtBalanceUtils` da API não tem teste próprio; é exercitado via `Codigo/Pulso/api/tests/unit/utils/debtMapper.test.js` e `debtService.test.js`. A cópia do web tem `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js`.

## Divergências entre card e código
- Card: excluir pagamento "reabre se quitada sem saldo pago". Código: reabre sempre que a dívida está quitada e, após a remoção, ainda há saldo restante (mesmo com outros pagamentos).
- Como `quitar` sempre registra um pagamento do restante, na prática o `reabrir` manual só funciona para dívidas quitadas sem pagamentos (dados legados); nos demais casos o usuário precisa excluir um pagamento.
- `excluirPagamento` não exige que a dívida esteja quitada nem aberta: pagamentos podem ser removidos em qualquer estado.
