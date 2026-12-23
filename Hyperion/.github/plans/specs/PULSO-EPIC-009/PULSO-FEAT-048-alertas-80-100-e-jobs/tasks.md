# Tasks — Alertas 80%/100% e jobs

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-099 | Backend — alertas de orçamento e dedup | `criarNotificacaoOrcamento` (tipos, título, mensagem, `linkAcao: '/budget'`, dedup), `verificarLimitesUsuarioENotificar` (skip sem orçamento) e `verificarLimitesENotificar` (todos os usuários com orçamento no mês atual). | API | `Codigo/Pulso/api/src/services/budgetService.js`, `Codigo/Pulso/api/src/services/notificationService.js`, `Codigo/Pulso/api/src/repositories/notificationRepository.js` |
| PULSO-TASK-100 | Backend — budgetAlertJob, cron e userSync | `runBudgetAlertJob` com log; registrado na fila `budget-alert` com cron de 20 min; disparado em `/api/cron` tick/daily; `syncPendingJobsForUser` chamado por `POST /api/sync` (acionado pelo hook `useUserSync`). | API / Web | `Codigo/Pulso/api/src/jobs/budgetAlertJob.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/services/userSyncService.js`, `Codigo/Pulso/web/src/hooks/useUserSync.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/jobs/budgetAlertJob.test.js`, `Codigo/Pulso/api/tests/unit/jobs/registry.test.js` | ⚠️ parcial (cron controller sem teste) |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |

## Divergências entre card e código
- O sync não é "pós-transação": roda quando o web monta o layout principal, limitado a uma vez a cada 20 min por sessão (`sessionStorage`). Uma despesa que estoura o limite só gera alerta no próximo job ou sync. ✅ Corrigido em PULSO-TASK-205 (criar/editar despesa do mês atual já verifica os limites; o sync continua como está)
- Não há execução do job no startup do servidor (o card diz "via cron e startup").
- O `percentual` entra nos metadados, mas não na deduplicação: cada categoria recebe no máximo um alerta de cada tipo por mês. A busca olha só as 200 notificações mais recentes do tipo, e o job de limpeza de notificações pode permitir reenvio.
- ~~A comparação com 80/100 usa o `percentualUsado` já arredondado a 1 casa (79,96% dispara alerta de 80%).~~ ✅ Corrigido em PULSO-TASK-203
- ~~Os dois tipos usam a mesma mensagem (o ternário tem ramos idênticos).~~ ✅ Corrigido em PULSO-TASK-203

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-203 (BUG-20) — Corrigir alertas e edição de limites do orçamento — ✅ corrigido: fronteira de 80%/100% pelo percentual exato (79,96% não alerta; 99,98% é alerta de 80%) e mensagens distintas ("Restam …" no alerta, "ultrapassou em …" no estouro).
- PULSO-TASK-205 (PRD-09) — Disparar o alerta de orçamento após a transação e alinhar a tela — ✅ corrigido: `criarTransacao`/`editarTransacao` chamam `verificarLimitesUsuarioENotificar` para despesas do mês atual (falha só vai para o log; a deduplicação existente evita alerta repetido).
