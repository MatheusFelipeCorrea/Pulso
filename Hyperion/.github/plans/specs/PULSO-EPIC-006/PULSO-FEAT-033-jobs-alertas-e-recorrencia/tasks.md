# Tasks — Jobs — alertas e recorrência

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-068 | Backend — jobs alerta e recorrência | `verificarLembretesENotificar` (data de alerta = vencimento − antecedência no fuso do app, deduplicação por `lembreteId` + `dataAlerta`, link `/calendar`); `gerarInstanciasMensais` e `avancarRepeticaoPorDias` (teto 10.000, guarda `> 0`); jobs registrados no registry e disparados por `/api/cron/daily`. | API / Cron | `Codigo/Pulso/api/src/services/reminderAlertService.js`, `Codigo/Pulso/api/src/jobs/reminderAlertJob.js`, `Codigo/Pulso/api/src/jobs/reminderRecurrenceJob.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/middlewares/cronAuthMiddleware.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js`, `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 3b | `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js`, `Codigo/Pulso/api/tests/unit/jobs/registry.test.js`, `Codigo/Pulso/api/tests/unit/jobs/reminderAlertJob.test.js` | ⚠️ parcial (`cronController.daily` sem teste) |

## Divergências entre card e código
- ~~**RN-098:** `gerarInstanciasMensais` só considera templates com `pago: false`. Quando o usuário marca como pago o lembrete original (o template), a recorrência mensal para de gerar novas instâncias.~~ ✅ Corrigido em PULSO-TASK-189.
- ~~As instâncias geradas não copiam `horaLembrete` (ficam com o padrão "10:00") nem `repetirCadaDias`, e não são sincronizadas com o Google (`sincronizado: false`, `googleEventId: null`) até um resync manual.~~ ✅ Corrigido em PULSO-TASK-189 para `horaLembrete` e sincronização; `repetirCadaDias` continua não sendo copiado (o card não pede e mudaria o comportamento das instâncias).
- A instância é gerada para o **mês corrente** em que o cron roda, não "no próximo mês" como diz RN-098. Se o template for criado depois do dia de recorrência, a instância do mês já nasce vencida e seu alerta não dispara.
- ~~O teste de `obterDataAlerta` usa a antecedência `DOIS_DIAS`, que não existe no enum (cobre apenas o fallback para 1 dia).~~ ✅ Corrigido em PULSO-TASK-228: o teste percorre os cinco valores do enum `AntecedenciaLembrete` e o fallback tem caso próprio.
- O job de alertas carrega todos os lembretes não pagos de todos os usuários sem paginação (pendência registrada no épico).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-189 (BUG-09) — Manter a recorrência mensal após pagar o lembrete original (RN-098) — ✅ corrigido: o job deixou de filtrar templates pagos, as instâncias copiam `horaLembrete` e são sincronizadas com o Google quando o usuário está conectado (falha de sync não interrompe o job).
- PULSO-TASK-228 (TST-03) — Corrigir dados fora do domínio nos testes — ✅ corrigido: `reminderAlertService.test.js` usa as antecedências reais (`NO_DIA` a `UMA_SEMANA`), testa o fallback separado e cobre o lembrete já notificado (não duplica).
