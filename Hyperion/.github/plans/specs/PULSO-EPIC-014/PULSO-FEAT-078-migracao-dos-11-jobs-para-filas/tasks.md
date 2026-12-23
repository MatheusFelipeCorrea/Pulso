# Tasks — Migração dos 11 jobs para filas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-156 | Backend — jobs de alertas e recorrência via fila | `budget-alert`, `debt-alert`, `reminder-alert`, `reminder-recurrence` e `recurring-transactions` entram no catálogo com agenda/fuso e passam a ser disparados por `dispatchJob` (`publishOrRun`); funções `run*` mantidas. | API | `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/jobs/dispatcher.js`, `Codigo/Pulso/api/src/server.js`, `Codigo/Pulso/api/src/jobs/budgetAlertJob.js`, `Codigo/Pulso/api/src/jobs/recurringTransactions.js` |
| PULSO-TASK-157 | Backend — jobs de limpeza via fila | `token-cleanup`, `unverified-cleanup`, `debt-cleanup`, `expense-split-cleanup`, `notification-cleanup` e `chat-cleanup` no catálogo; consumidores registrados no boot; `cronController` (`tick`/`daily`) usa `dispatchJob`. | API | `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/routes/cronRoutes.js` |
| PULSO-TASK-158 | Testes — fallback sem broker e idempotência dos consumidores | Testes do `publishOrRun`, do store de idempotência, do consumidor (retry/DLQ), do dispatcher e integração com broker mockado em memória. | Testes | `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js`, `Codigo/Pulso/api/tests/unit/messaging/idempotency.test.js`, `Codigo/Pulso/api/tests/unit/messaging/consumer.test.js`, `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js`, `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js`, `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/integration/jobs-queue.test.js`, `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js` | ⚠️ parcial (`cronController` sem teste) |

## Divergências entre card e código
- ~~A PULSO-TASK-158 cita `tests/unit/messaging/publishOrRun.test.js`; o arquivo real é `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js`.~~ ✅ Corrigido em PULSO-TASK-230.
- "Consumidores idempotentes" vale só para a mesma mensagem (`messageId`) no mesmo processo; cada disparo do cron gera mensagem nova, então a não duplicação de notificações/dados depende das checagens internas de cada job.
- Com broker, `/api/cron/*` passa a responder `{ queued: true, messageId }` em vez do resultado do job (mudança de contrato da resposta).
- Os consumidores de jobs só são registrados se `AMQP_URL` existir no boot; o teste de idempotência do PULSO-TASK-158 para "excedeu retries vai para DLQ" está em `consumer.test.js`, não em teste de integração. (a PULSO-TASK-158 passou a registrar o local do teste em PULSO-TASK-230)

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-TASK-158 cita `publisher.test.js` e indica que o caso de DLQ está em `consumer.test.js`.
