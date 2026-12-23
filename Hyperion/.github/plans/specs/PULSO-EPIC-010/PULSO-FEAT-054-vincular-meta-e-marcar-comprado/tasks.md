# Tasks — Vincular meta e marcar comprado

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-110 | Backend — vincular e desvincular meta | `resolverMeta` (meta existente ATIVA/PAUSADA ou criação inline com prazo obrigatório), `vincularMeta` com `ajustarMetaValor`, `desvincularMeta` e flag `vincularMeta` no POST de criação. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js`, `Codigo/Pulso/api/src/routes/purchasePlanningRoutes.js` |
| PULSO-TASK-111 | Backend — marcar comprado e transação | `marcarComprado`: valida item DESEJADO, resolve categoria de despesa, cria transação "Compra: {nome}", marca COMPRADO e conclui a meta vinculada. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 / 1b | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js`, `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ✅ coberto (meta alheia) |

## Divergências entre card e código
- ~~**Segurança (IDOR):** em `vincularMeta`, quando `metaId` é informado, o service pula `resolverMeta` e grava o vínculo sem checar se a meta é do usuário nem se está ATIVA/PAUSADA.~~ — Corrigido em PULSO-TASK-173 (`vincularMeta` agora sempre valida dono e status via `resolverMeta`).
- ~~O bloqueio "meta CANCELADA/CONCLUIDA no vínculo" do card só vale na criação do item (`criarItem` → `resolverMeta`), não em `POST /:id/vincular-meta` com `metaId`.~~ — Corrigido em PULSO-TASK-173.
- ~~RN-092 prevê "opção" de registrar a transação; o código sempre cria a despesa.~~ — Corrigido em PULSO-TASK-207 (`registrarTransacao` com padrão `true` na API e toggle no modal de confirmação).
- ~~`marcarComprado` não usa transação de banco: criação da despesa, atualização do item e conclusão da meta são operações separadas (falha no meio deixa estado parcial).~~ — Corrigido em PULSO-TASK-207 (escritas agrupadas em `prisma.$transaction`).
- `desvincularMeta` não bloqueia itens COMPRADO.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-173 (SEC-02) — Corrigir IDOR no vínculo de meta da compra — ✅ corrigido: `purchasePlanningService.vincularMeta` passa sempre por `resolverMeta`, exigindo que `metaId` pertença ao usuário autenticado (`404`) e tenha status `ATIVA` ou `PAUSADA` (`400`).
- PULSO-TASK-207 (PRD-14) — Dar a opção de não registrar a despesa no "Comprei!" (RN-092) e gravar em transação — ✅ corrigido: adicionado `registrarTransacao` (default `true`) no schema/service e toggle no modal "Registrar compra?", executando criação da despesa, conclusão da meta e atualização do item em `prisma.$transaction`.
