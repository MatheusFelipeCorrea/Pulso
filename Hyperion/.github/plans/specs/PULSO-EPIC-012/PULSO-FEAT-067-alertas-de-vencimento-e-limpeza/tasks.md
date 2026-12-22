# Tasks — Alertas de vencimento e limpeza

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-136 | Backend — debtAlertService e job | `verificarDividasENotificar` com `DIAS_ALERTA = [7, 2, 0]`, skip de saldo zero, dedup por `dividaId` + `dataAlerta` e notificação com `linkAcao: /debts`; `runDebtAlertJob` agendado 08:00 BRT e despachado no `/api/cron/daily`. | API | `Codigo/Pulso/api/src/services/debtAlertService.js`, `Codigo/Pulso/api/src/jobs/debtAlertJob.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/repositories/notificationRepository.js` |
| PULSO-TASK-137 | Backend — debtCleanupJob 180 dias | `runDebtCleanupJob` chama `excluirQuitadasAntigas(180)` e loga a quantidade; agendado 02:00 BRT e despachado no `/api/cron/daily`. | API | `Codigo/Pulso/api/src/jobs/debtCleanupJob.js`, `Codigo/Pulso/api/src/repositories/debtRepository.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/messaging/queues.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js`, `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` | ✅ coberto |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/jobs/debtAlertJob.test.js`, `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/jobs/debtCleanupJob.test.js` | ⚠️ parcial |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ⚠️ parcial |

## Divergências entre card e código
- TASK-136 cita dedup por `dividaId`, `dataAlerta` e `diasRestantes`; o repository compara só `dividaId` + `dataAlerta` (efeito igual: no máximo um alerta por dívida por dia).
- A deduplicação lê só as 200 notificações mais recentes do tipo para o usuário; acima disso um alerta repetido poderia passar.
- TASK-137 cita registro em `server.js`; o registro real é no catálogo `jobs/registry.js` (node-cron + fila) e no `cronController.daily`.
- `Documentacao/01-Produto/Requisitos/Readme.md` descreve o job como "vence hoje / em 2 dias", mas o código também alerta com 7 dias.
