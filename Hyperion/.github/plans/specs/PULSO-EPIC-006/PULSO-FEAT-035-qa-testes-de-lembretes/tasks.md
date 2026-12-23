# Tasks — QA — testes de lembretes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-072 | QA — testes unitários de lembretes | 10 suítes Jest de API (services de lembretes, alertas, Google OAuth/sync, calendário; jobs de alerta e recorrência; utils de mapper, antecedência e criptografia) e 3 suítes Vitest de Web (services de lembretes/calendário e `reminderUtils`). | Testes | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js`, `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js`, `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js`, `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js`, `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/reminderAlertJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderMapper.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js`, `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js`, `Codigo/Pulso/web/tests/unit/services/reminderService.test.js`, `Codigo/Pulso/web/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js`, `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js`, `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js`, `Codigo/Pulso/api/tests/unit/utils/googleOAuth.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/reminderAlertJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderMapper.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/services/reminderService.test.js`, `Codigo/Pulso/web/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- Os testes de RN-097 ("preserva lembrete quando sync falha", "preserva lembrete quando Google não está conectado") têm o sufixo "(RF-058b)", mas RF-058b trata do import Google → Pulso. A rastreabilidade fica errada.
- A task promete "Sync, import RF-058b" em `googleCalendarSyncService.test.js`, mas o import só é testado no caso desconectado; a atualização de título/data não tem teste.
- Os testes de `reminderService` verificam `removerEventoLembrete` passando pelo `emitEvent` da fila `CALENDAR_SYNC`, que só executa o handler na hora quando não há broker. A asserção depende desse fallback.
- ~~`reminderAlertService.test.js` usa a antecedência inexistente `DOIS_DIAS` e não cobre o ramo de notificação duplicada.~~ ✅ Corrigido em PULSO-TASK-228.
- Não há testes de rota/HTTP (Zod, `401`, `404` cross-user) nem de componentes React do calendário, embora o card fale em "fluxos críticos documentados no epic".

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-228 (TST-03) — Corrigir dados fora do domínio nos testes — ✅ corrigido: `reminderAlertService.test.js` usa só antecedências do enum `AntecedenciaLembrete` e cobre o lembrete já notificado (Scenario 4).
