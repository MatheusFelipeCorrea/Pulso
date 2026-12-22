# Tasks — Pagamentos, quitação e saldo

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-121 | Backend — marcar/desmarcar pago e quitação | `marcarParticipantePago` (PAGO + `dataPagamento`, cancela lembretes cobertos), `desmarcarParticipantePago` (volta PENDENTE) e `sincronizarStatusDivisao` (quita/reabre via repository); rotas `PATCH .../pagar` e `.../despagar`. | API | `Codigo/Pulso/api/src/services/expenseSplitService.js`, `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js`, `Codigo/Pulso/api/src/controllers/expenseSplitController.js`, `Codigo/Pulso/api/src/routes/expenseSplitRoutes.js` |
| PULSO-TASK-122 | Backend — saldo consolidado (resumo) | `calcularResumo` soma `meDevem`/`euDevo` nas divisões `ATIVA`, arredonda com `roundMoney` e usa `contarTodasCriadas` para `possuiDivisoes`; rota `GET /resumo`. | API | `Codigo/Pulso/api/src/services/expenseSplitService.js`, `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js`, `Codigo/Pulso/api/src/routes/expenseSplitRoutes.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ⚠️ parcial |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 8 | — | ⚠️ lacuna |
| Scenario 9 | `Codigo/Pulso/api/tests/unit/repositories/expenseSplitRepository.test.js` | ✅ coberto |

## Divergências entre card e código
- O resumo é só do ponto de vista do organizador: se o organizador marcou a própria parte como `PAGO` sem ter pago a conta, a divisão não entra em nenhuma das somas; dívidas entre outros participantes nunca entram (coerente com o card, mas não explícito nele).
- ~~Desmarcar um pagamento não reativa o lembrete de cobrança que já tinha sido cancelado (marcado como pago) quando todos os cobertos quitaram.~~ ✅ Corrigido em PULSO-TASK-195.
- ~~Pagar/despagar não é atômico: atualizar participante, cancelar lembretes e quitar/reabrir a divisão são chamadas separadas, sem transação.~~ ✅ Corrigido em PULSO-TASK-196 (o cancelamento/reativação de lembretes continua fora da transação por envolver o Google Agenda).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-195 (BUG-13) — Limpar e reativar lembretes de cobrança corretamente — ✅ corrigido: `desmarcarParticipantePago` reativa (`pago: false`) o lembrete cancelado mais recente do participante, se ele não tiver outro ativo.
- PULSO-TASK-196 (BUG-15e) — Gravar pagamentos e lembrete de cobrança em transação — ✅ corrigido: o status do participante e a quitação/reabertura da divisão são gravados juntos em `prisma.$transaction` (`registrarStatusParticipante`); uma falha no meio desfaz tudo.
