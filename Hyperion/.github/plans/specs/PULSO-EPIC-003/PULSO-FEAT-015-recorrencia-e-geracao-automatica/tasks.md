# Tasks — Recorrência e geração automática

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-031 | Job recurringTransactions e recurrenceUtils | Job que lista mães recorrentes, verifica ocorrência do dia (WEEKLY+INTERVAL, MONTHLY, YEARLY, `UNTIL`), deduplica a filha do dia e cria a filha copiando tags; agendado às 00:05 (`registry.js`) e disparado em `/api/cron/daily`; utils de `UNTIL`; builder de RRULE e campos de recorrência no formulário. | API / Infra / Web | `Codigo/Pulso/api/src/jobs/recurringTransactions.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/utils/recurrenceUtils.js`, `Codigo/Pulso/web/src/utils/transactionRecurrence.js`, `Codigo/Pulso/web/src/components/features/transactions/TransactionFormModal.jsx` |
| PULSO-TASK-032 | Exclusão recorrente com preservação de histórico | `excluirTransacao` distingue mãe/filha; com `excluirFuturas` remove filhas ≥ corte e encerra a mãe com `UNTIL`; modal com "Excluir só esta" / "Excluir esta e futuras" enviando `dataCorte` = data da transação. | API / Web | `Codigo/Pulso/api/src/services/transactionService.js`, `Codigo/Pulso/api/src/repositories/transactionRepository.js`, `Codigo/Pulso/web/src/components/features/transactions/DeleteTransactionModal.jsx`, `Codigo/Pulso/web/src/services/transactionService.js`, `Codigo/Pulso/web/src/utils/confirmDeleteMessages.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js` | ⚠️ parcial |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |
| Scenario 2b | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |
| Scenario 3b | `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ⚠️ parcial |

`recurrenceUtils.js` (API) não tem teste unitário próprio; é exercitado indiretamente pelos testes de exclusão.

## Divergências entre card e código
- ~~**Mãe com data futura duplica a ocorrência:** a mãe já é um lançamento na sua data; quando essa data chega, o job (que usa a data da mãe como base e só procura filhas) cria também uma filha no mesmo dia — valor contado duas vezes.~~ ✅ Corrigido em PULSO-TASK-185.
- ~~**"Excluir esta e futuras" na mãe não remove a mãe:** só filhas ≥ corte são apagadas; a mãe vira lançamento comum (o teste confirma `excluir` não chamado). Para o usuário, "esta" continua na lista.~~ ✅ Corrigido em PULSO-TASK-186.
- ~~**"Excluir só esta" na mãe encerra a série:** `paiId` tem `onDelete: SetNull`; as filhas ficam órfãs e o job não gera mais ocorrências (não há mãe), sem aviso na UI.~~ ✅ Corrigido em PULSO-TASK-186 (promoção da próxima ocorrência; aviso no modal quando não há nenhuma).
- ~~**Transferência recorrente:** as filhas não recebem `recursoDestino` (ver PULSO-FEAT-014).~~ ✅ Corrigido em PULSO-TASK-184.
- ~~`MONTHLY` exige o mesmo dia do mês: séries no dia 29–31 pulam meses mais curtos.~~ ✅ Corrigido em PULSO-TASK-188.
- O card fala em agendamento em `server.js`; o cron está em `jobs/registry.js` (`'5 0 * * *'`, sem `timezone`, ou seja, no fuso do servidor) e `server.js` só chama `startJobSchedulers` fora da Vercel.
- ~~O formulário de edição mostra o checkbox "Repetir automaticamente", mas a API não aceita alterar `recorrente`/`regraRecorrencia` no `PATCH`.~~ ✅ Corrigido em PULSO-TASK-187 (checkbox removido da edição).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-184 (BUG-04) — Copiar o recurso de destino nas transferências recorrentes — ✅ corrigido: as filhas geradas pelo job herdam `recursoDestino` da mãe (ver PULSO-FEAT-014, Scenario 8).
- PULSO-TASK-185 (BUG-05) — Não duplicar a ocorrência da mãe recorrente com data futura — ✅ corrigido: o job não gera filha no dia da mãe nem antes dele; a primeira filha nasce no período seguinte (Scenario 3b).
- PULSO-TASK-186 (BUG-06) — Corrigir a exclusão de recorrência a partir da mãe — ✅ corrigido: "esta e futuras" na mãe apaga mãe e filhas em `prisma.$transaction`; "só esta" promove a filha mais antiga a mãe (reapontando as demais) e, sem filhas, o modal avisa que a série será encerrada (Scenarios 4 e 6).
- PULSO-TASK-188 (BUG-08) — Tratar recorrência mensal nos dias 29 a 31 — ✅ corrigido: o dia da ocorrência é limitado ao último dia do mês (`MONTHLY` e também `YEARLY` de 29/02), então meses curtos não são mais pulados (Scenario 2b).
- PULSO-TASK-231 (BUG-26) — Aplicar a validação de query string no Express 5 — ✅ corrigido: o `validateMiddleware` não conseguia substituir o `req.query` e `excluirFuturas=false` chegava como string verdadeira, apagando a série no "Excluir só esta"; agora chega boolean e o controller aceita os dois formatos (Scenario 4b).
