# Tasks — Backend — API de viagens

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-049 | Banco de dados — viagens, despesas, observações e favoritas | Models `Viagem` (`destinoMeta` Json, `metaId` `@@unique`, `onDelete: SetNull` na meta), `DespesaViagem` (enum de 10 categorias, `Decimal(12,2)`), `ObservacaoViagem` (checklist Json, tipo opcional) e `MoedaFavorita` (`@@unique([usuarioId, codigo])`), com as 4 migrations citadas. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260609180000_trip_expense_categories`, `Codigo/Pulso/api/prisma/migrations/20260609190000_viagem_observacoes`, `Codigo/Pulso/api/prisma/migrations/20260617130000_viagem_destino_meta`, `Codigo/Pulso/api/prisma/migrations/20260804130000_viagem_meta_id_unique` |
| PULSO-TASK-051 | Backend — viagemRepository e viagemMapper | Repository sempre filtrando por `usuarioId` (inclusive em despesas/observações via `viagem: { usuarioId }`), includes ordenados e `buscarPorMetaId`; mapper com `totalBrl`, `quantidadeDespesas`, `quantidadeObservacoes` e meta resumida via `calcProgressoMeta`. | API | `Codigo/Pulso/api/src/repositories/viagemRepository.js`, `Codigo/Pulso/api/src/utils/viagemMapper.js` |
| PULSO-TASK-052 | Backend — viagemService CRUD e resolução de destino | `criarViagem`/`editarViagem` com `resolverDestinoPayload` (GeoNames, catálogo ou aeroporto), data futura no fuso do app, moeda do catálogo e `validarMetaVinculo` (404/409); `listarDestinosViagem`, `listarOrigensViagem`, `obterResumoPagina`; rotas, controller e schemas Zod. | API | `Codigo/Pulso/api/src/services/viagemService.js`, `Codigo/Pulso/api/src/controllers/viagemController.js`, `Codigo/Pulso/api/src/routes/viagemRoutes.js`, `Codigo/Pulso/api/src/schemas/viagemSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 4b | `Codigo/Pulso/api/tests/unit/schemas/viagemSchemas.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js` | ⚠️ parcial |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto (GET/DELETE; PATCH e id não CUID sem teste de rota) |

## Divergências entre card e código
- ✅ **Corrigido (PULSO-TASK-213):** ~~**Provável bug (análise estática):**~~ `editarViagemSchema` define `destinoMeta` sem `source`, `geonameId`, `region`, `lat`, `lng` e `hubIata`, e o Zod descarta essas chaves. Uma viagem com destino do GeoNames (`catalogId: "GN-…"`) cai no ramo de catálogo de `resolverDestinoPayload` e recebe `400` "Destino inválido. Selecione um local da lista.". Como o `TripFormModal` sempre reenvia `destino` + `destinoMeta`, qualquer edição dessas viagens (inclusive vincular meta pelo detalhe) falha quando `GEONAMES_USERNAME` está configurado.
- Não há nenhum teste de `viagemService`, `viagemRepository`, `viagemMapper` nem das rotas `/api/viagens` (a PULSO-TASK-060 também não os prevê).
- Em corrida com o mesmo `metaId`, a constraint `@@unique([metaId])` é a última barreira; o `errorMiddleware` converte o P2002 em `meta_id` para `409` "Esta meta já está vinculada a outra viagem" (comportamento correto, mas sem teste).
- O `POST` resolve a capa (Wikipedia/Commons) de forma síncrona antes de gravar; o épico já lista "capa assíncrona na criação" como pendência.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-213 (BUG-03) — Aceitar destino do GeoNames na edição de viagem — ✅ corrigido: criação e edição passam a usar o mesmo `destinoMetaSchema` (com `source`, `geonameId`, `region`, `lat`, `lng`, `hubIata`); teste em `Codigo/Pulso/api/tests/unit/schemas/viagemSchemas.test.js`.
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
