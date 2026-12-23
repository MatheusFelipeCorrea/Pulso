# Tasks — Backend — API de metas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-037 | Banco de dados — Meta e AporteMeta | Models `Meta` e `AporteMeta`, enums `TipoMeta` e `StatusMeta`, `prioridade` com enum compartilhado `Prioridade`; índices `[usuarioId, status]`, `[usuarioId, prazo]`, `[metaId, data DESC]`; cascade de aportes e `Viagem.metaId` com `SetNull` (único). | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260615120000_metas/migration.sql` |
| PULSO-TASK-039 | Backend — metaService e metaRepository | Repository com filtros, paginação (limite 1–100), contadores, atividade/conclusões recentes e CRUD escopado por `usuarioId`; service com `listarMetas`, `calcularResumo`, `criarMeta` (RN-061 + gamificação), `editarMeta`, `excluirMeta`. | API | `Codigo/Pulso/api/src/repositories/metaRepository.js`, `Codigo/Pulso/api/src/services/metaService.js` |
| PULSO-TASK-040 | Backend — metaRoutes, controller e schemas | Rotas em `/api/metas` com `authMiddleware` e validação Zod; controller seta headers de paginação e status `200/201/204`. | API | `Codigo/Pulso/api/src/routes/metaRoutes.js`, `Codigo/Pulso/api/src/routes/index.js`, `Codigo/Pulso/api/src/controllers/metaController.js`, `Codigo/Pulso/api/src/schemas/metaSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial (tipo inferido e gamificação não verificados) |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial (só criação) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 3b | `Codigo/Pulso/api/tests/unit/schemas/metaSchemas.test.js`, `Codigo/Pulso/api/tests/unit/controllers/metaController.test.js` | ✅ coberto |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto (PATCH/DELETE; listagem e resumo sem teste de rota) |
| Scenario 8 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~`limite` não tem máximo no schema Zod; o repositório corta em 100, mas o service calcula `paginas` com o `limite` bruto, então `X-Total-Pages` fica errado para `limite > 100`.~~ ✅ Corrigido em PULSO-TASK-200.
- O status `CANCELADA` existe no enum e nos filtros, mas nenhum fluxo da API chega nele (o `PATCH` bloqueia `CANCELADA` e o `DELETE` remove fisicamente).
- O resumo calcula `totalEmMetas`, `totalAcumulado` e `progressoMedio` só sobre metas ATIVA + PAUSADA (concluídas ficam de fora); o card não define o escopo.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-200 (BUG-16a) — Corrigir X-Total-Pages de metas com limite acima de 100 — ✅ corrigido: `listarMetasQuerySchema` limita `limite` a 100 e `listarMetas` calcula as páginas com o mesmo teto do repositório (Scenario 3b).
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
