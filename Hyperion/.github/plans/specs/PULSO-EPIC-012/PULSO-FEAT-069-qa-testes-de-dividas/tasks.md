# Tasks — QA — testes de dívidas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-140 | QA — testes de dívidas | Suítes unitárias Jest na API (service, alertas, mapper, jobs) e Vitest no web (utils de saldo/badge/filtros, client HTTP e helper do modal de detalhes). | Testes | `Codigo/Pulso/api/tests/unit/services/debtService.test.js`, `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js`, `Codigo/Pulso/api/tests/unit/utils/debtMapper.test.js`, `Codigo/Pulso/api/tests/unit/jobs/debtCleanupJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/debtAlertJob.test.js`, `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/debtFilters.test.js`, `Codigo/Pulso/web/tests/unit/services/debtService.test.js`, `Codigo/Pulso/web/tests/unit/components/debtDetailsModal.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/debtMapper.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/jobs/debtAlertJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/debtCleanupJob.test.js`, `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/debtFilters.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/services/debtService.test.js`, `Codigo/Pulso/web/tests/unit/components/debtDetailsModal.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- O card lista "reabrir" no escopo do `debtService.test.js`, mas só a reabertura automática por exclusão de pagamento é testada; `reabrirDivida` não tem teste.
- ~~`debtMapper.test.js` usa direções inexistentes no enum (`A_RECEBER`, `A_PAGAR`); o teste passa porque o mapper não valida a direção, mas os dados não refletem o domínio.~~ ✅ Corrigido em PULSO-TASK-228 (`ME_DEVEM`/`EU_DEVO`).
- `debtDetailsModal.test.js` testa só o helper `getPaymentHistoryText`, não a renderização do modal.
- `debtAlertJob.test.js` existe mas não está listado no card.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-228 (TST-03) — Corrigir dados fora do domínio nos testes — ✅ corrigido: `debtMapper.test.js` usa as direções do enum `DirecaoDivida` (`ME_DEVEM` e `EU_DEVO`).
