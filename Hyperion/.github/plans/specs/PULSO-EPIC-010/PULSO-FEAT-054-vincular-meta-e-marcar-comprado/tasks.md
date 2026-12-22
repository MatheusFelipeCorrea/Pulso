# Tasks — Vincular meta e marcar comprado

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-110 | Backend — vincular e desvincular meta | `resolverMeta` (meta existente ATIVA/PAUSADA ou criação inline com prazo obrigatório), `vincularMeta` com `ajustarMetaValor`, `desvincularMeta` e flag `vincularMeta` no POST de criação. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js`, `Codigo/Pulso/api/src/routes/purchasePlanningRoutes.js` |
| PULSO-TASK-111 | Backend — marcar comprado e transação | `marcarComprado`: valida item DESEJADO, resolve categoria de despesa, cria transação "Compra: {nome}", marca COMPRADO e conclui a meta vinculada. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- **Segurança (IDOR):** em `vincularMeta`, quando `metaId` é informado, o service pula `resolverMeta` e grava o vínculo sem checar se a meta é do usuário nem se está ATIVA/PAUSADA. Com `ajustarMetaValor: true` o `metaRepository.atualizar` (escopado por `usuarioId`) falha para meta alheia, mas sem ele o vínculo é aceito e o `mapItem` expõe dados da meta de outro usuário.
- O bloqueio "meta CANCELADA/CONCLUIDA no vínculo" do card só vale na criação do item (`criarItem` → `resolverMeta`), não em `POST /:id/vincular-meta` com `metaId`.
- RN-092 prevê "opção" de registrar a transação; o código sempre cria a despesa.
- `marcarComprado` não usa transação de banco: criação da despesa, atualização do item e conclusão da meta são operações separadas (falha no meio deixa estado parcial).
- `desvincularMeta` não bloqueia itens COMPRADO.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-173 (SEC-02) — Corrigir IDOR no vínculo de meta da compra
- PULSO-TASK-207 (PRD-14) — Dar a opção de não registrar a despesa no "Comprei!" (RN-092) e gravar em transação
