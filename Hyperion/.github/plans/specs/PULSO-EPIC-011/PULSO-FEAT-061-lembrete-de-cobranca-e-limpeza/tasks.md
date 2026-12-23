# Tasks — Lembrete de cobrança e limpeza

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-123 | Backend — lembrete de cobrança (RF-120) | `criarLembreteCobranca` valida pendentes e duplicidade, cria o `Lembrete` via `reminderService` (título "Cobrar {nomes} — {titulo}", valor = soma, vencimento +2 dias) e vincula N:N; `cancelarLembretesQuitados` marca o lembrete como pago quando todos os cobertos quitam; rota `POST /:id/lembrete`. | API | `Codigo/Pulso/api/src/services/expenseSplitService.js`, `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js`, `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js`, `Codigo/Pulso/api/src/routes/expenseSplitRoutes.js` |
| PULSO-TASK-124 | Backend — exclusão e cleanup 180 dias | `excluirDivisao` bloqueia `QUITADA` e remove lembretes vinculados; job `runExpenseSplitCleanupJob` com `DIAS_RETENCAO_QUITADAS = 180`, registrado na fila `expense-split-cleanup` (cron diário 02:30 BRT) e no endpoint de cron diário. | API | `Codigo/Pulso/api/src/jobs/expenseSplitCleanupJob.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/messaging/queues.js`, `Codigo/Pulso/api/src/controllers/cronController.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ⚠️ parcial |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/jobs/expenseSplitCleanupJob.test.js` | ⚠️ parcial |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~Editar os participantes de uma divisão (`substituirParticipantes`) apaga os vínculos N:N e deixa o lembrete ativo órfão no calendário — o card pede que não sobrem lembretes órfãos, mas só a exclusão trata isso.~~ ✅ Corrigido em PULSO-TASK-194.
- ~~O job de 180 dias exclui a divisão, mas não os lembretes vinculados (já marcados como pagos); eles permanecem no módulo Lembretes sem vínculo.~~ ✅ Corrigido em PULSO-TASK-195.
- ~~O lembrete é criado antes do vínculo N:N, fora de transação: se o vínculo falhar, sobra um lembrete sem participantes.~~ ✅ Corrigido em PULSO-TASK-196.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-194 (BUG-12) — Corrigir a edição da divisão de despesas — ✅ corrigido: ao recriar os participantes, a API remove os lembretes de cobrança vinculados (sem órfãos no calendário/Google Agenda).
- PULSO-TASK-195 (BUG-13) — Limpar e reativar lembretes de cobrança corretamente — ✅ corrigido: o job de 180 dias remove os lembretes vinculados antes de excluir as divisões; desfazer pagamento reativa o lembrete cancelado mais recente do participante.
- PULSO-TASK-196 (BUG-15e) — Gravar pagamentos e lembrete de cobrança em transação — ✅ corrigido: o lembrete de cobrança é criado já com o vínculo N:N aos participantes numa única escrita aninhada (atômica), sem lembrete órfão se o vínculo falhar.
