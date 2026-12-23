# Tasks — Backend — API e painel de planejamento

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-105 | Banco de dados — ItemPlanejamentoCompra | Model `ItemPlanejamentoCompra` (nome, valor, prioridade, categoria, parcelas, meta, status, transação, imagem) com enums `StatusItemCompra` e `CategoriaItemCompra` e três migrations. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260620140000_planejamento_compra/migration.sql`, `Codigo/Pulso/api/prisma/migrations/20260620160000_item_compra_imagem/migration.sql`, `Codigo/Pulso/api/prisma/migrations/20260707220214_reorganiza_categorias_item_compra/migration.sql` |
| PULSO-TASK-106 | Backend — repository e mapper | Repository Prisma (listar desejados/comprados, CRUD, agrupamento por categoria) e mappers `mapItem`/`mapItemComprado` com meses, simulações, meta e resumo da transação. | API | `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js`, `Codigo/Pulso/api/src/utils/purchasePlanningMapper.js` |
| PULSO-TASK-108 | Backend — service CRUD e rotas | Service `listarPainel`/`criarItem`/`editarItem`/`excluirItem`, schemas Zod, controller e rotas montadas em `/api/planejamento-compra` com `authMiddleware`. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js`, `Codigo/Pulso/api/src/controllers/purchasePlanningController.js`, `Codigo/Pulso/api/src/routes/purchasePlanningRoutes.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ⚠️ parcial (só `inferirCategoria`) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ⚠️ parcial (DELETE; PATCH sem teste de rota) |
| Scenario 8 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- O histórico `comprados` do painel é limitado a 8 itens; o card não define limite nem há rota de histórico completo.
- `repository.atualizar`/`excluir` filtram só por `id`; o escopo por usuário depende do `buscarItem` prévio no service (correto hoje, mas frágil).
- O formulário web nunca envia `categoria`, então na prática a categoria é sempre inferida na criação e não muda na edição pela UI.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
