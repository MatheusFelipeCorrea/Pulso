# Tasks — Aportes e ciclo de vida da meta

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-042 | Backend — registrarAporte e notificação META_ATINGIDA | `registrarAporte` valida status ATIVA, valor ≤ restante e data não futura; cria `AporteMeta`, incrementa `valorAtual`, auto-conclui via `sincronizarConclusao` e notifica `META_ATINGIDA` (`linkAcao: '/goals'`, `escopo: 'PESSOAL'`). | API | `Codigo/Pulso/api/src/services/metaService.js`, `Codigo/Pulso/api/src/repositories/metaRepository.js`, `Codigo/Pulso/api/src/controllers/metaController.js`, `Codigo/Pulso/api/src/schemas/metaSchemas.js` |
| PULSO-TASK-043 | Backend — transições de status e excluirAporte com reabertura | `editarMeta` aplica a máquina de estados (pausar/retomar/concluir, CANCELADA bloqueada, meta concluída protegida); `excluirAporte` subtrai o valor e reabre CONCLUIDA → ATIVA quando volta a faltar valor. | API | `Codigo/Pulso/api/src/services/metaService.js`, `Codigo/Pulso/api/src/routes/metaRoutes.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial (meta concluída coberta) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial |
| Scenario 6b | `Codigo/Pulso/api/tests/unit/repositories/metaRepository.test.js`, `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 6c | `Codigo/Pulso/api/tests/unit/services/metaService.test.js`, `Codigo/Pulso/api/tests/unit/repositories/metaRepository.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial |

## Divergências entre card e código
- ~~**Regra de negócio:** o bloqueio de meta concluída só olha `dados.status !== 'CONCLUIDA'`. Um `PATCH` com `status: 'CONCLUIDA'` mais outros campos altera nome, prazo ou `valorAlvo` de meta já concluída; aumentar o alvo deixa uma meta CONCLUIDA com valor restante > 0.~~ ✅ Corrigido em PULSO-TASK-198.
- ~~**Concorrência:** criar o aporte e atualizar `valorAtual` são escritas separadas, sem transação, e o novo valor é calculado a partir da leitura anterior. Dois aportes simultâneos podem ultrapassar o alvo (RN-062) ou perder incremento.~~ ✅ Corrigido em PULSO-TASK-199.
- Reduzir `valorAlvo` até igualar o `valorAtual` via `PATCH` não auto-conclui a meta (só o aporte chama `sincronizarConclusao`).
- `excluirAporte` recalcula por subtração (`valorAtual - aporte.valor`, mínimo 0), não pela soma dos aportes restantes. (Desde a PULSO-TASK-236 a exclusão e a atualização rodam na mesma transação; a regra de cálculo não mudou.)
- ~~`excluirAporte` exclui o aporte e atualiza a meta em escritas separadas: uma falha entre elas desalinha `valorAtual`.~~ ✅ Corrigido em PULSO-TASK-236.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-198 (BUG-14) — Impedir a edição de meta concluída via PATCH — ✅ corrigido: `editarMeta` recusa qualquer campo além de `status: 'CONCLUIDA'` em meta concluída e trata o reenvio do status como no-op (Scenario 5).
- PULSO-TASK-199 (BUG-15a) — Gravar aportes de meta em transação (RN-062) — ✅ corrigido: `metaRepository.registrarAporteComSoma` faz trava da meta + aporte + `valorAtual` pela soma + conclusão em `prisma.$transaction`, abortando se a soma passar do alvo (Scenario 6b; Scenario 2 agora verifica a notificação).
- PULSO-TASK-236 — Gravar em transação: copiar orçamentos para outro mês e excluir aporte de meta — ✅ corrigido: `excluirAporte` exclui o aporte e atualiza `valorAtual`/status da meta dentro de `metaRepository.emTransacao` (`prisma.$transaction`); falha no meio desfaz as duas escritas (Scenario 6c).
