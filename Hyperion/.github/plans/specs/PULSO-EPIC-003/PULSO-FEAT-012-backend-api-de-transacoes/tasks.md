# Tasks — Backend — API de transações

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-025 | Banco de dados — transações, tags e vínculos | Models `Transacao` (com `recursoDestino`, `recorrente`, `regraRecorrencia`, `paiId`), `Tag` (único `[usuarioId, nome]`), `TransacaoTag` (M:N) e `Categoria.grupoBeneficio`; índices por usuário + data/categoria/tipo/recurso/recorrente. | Banco | `Codigo/Pulso/api/prisma/schema.prisma` |
| PULSO-TASK-026 | Backend — transactionService e repository | Service com listagem paginada, resumo (fluxo/benefício/conta/carteira), criar/editar/excluir e side-effects; repository com `buildWhere`, agregados por tipo, vínculo de tags e operações de recorrência; mapper e cálculo de saldo por recurso. | API | `Codigo/Pulso/api/src/services/transactionService.js`, `Codigo/Pulso/api/src/repositories/transactionRepository.js`, `Codigo/Pulso/api/src/services/transactionFilterService.js`, `Codigo/Pulso/api/src/utils/transactionMapper.js`, `Codigo/Pulso/api/src/utils/resourceBalanceUtils.js` |
| PULSO-TASK-027 | Backend — routes, controller e schemas | Rotas autenticadas `GET /`, `/resumo`, `/filtros`, `/sugestao-categoria`, `POST /`, `PATCH /:id`, `DELETE /:id` com schemas Zod; paginação exposta em headers; montadas em `/transacoes`. | API | `Codigo/Pulso/api/src/routes/transactionRoutes.js`, `Codigo/Pulso/api/src/controllers/transactionController.js`, `Codigo/Pulso/api/src/schemas/transactionSchemas.js`, `Codigo/Pulso/api/src/constants/transactionOptions.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/transactionFilterService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 5b | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ⚠️ parcial (categoria/tag de outro usuário sem teste) |
| Scenario 8 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

Não há testes de integração HTTP para `/api/transacoes` (schemas Zod, headers e status codes não são exercitados ponta a ponta).

## Divergências entre card e código
- ~~`editarTransacaoSchema` não aceita `recorrente` nem `regraRecorrencia`: o formulário web envia esses campos na edição, mas o Zod os descarta silenciosamente.~~ ✅ Corrigido em PULSO-TASK-187: a recorrência segue não editável no `PATCH`, e o formulário deixou de exibir o checkbox e de enviar esses campos na edição.
- ~~Em `editarTransacao`, a transação é atualizada **antes** de validar as tags; se uma tag não existir, a API retorna `404` mas os demais campos já foram gravados (atualização parcial sem transação de banco).~~ ✅ Corrigido em PULSO-TASK-187.
- A task cita `transactionFilterService.obterOpcoes`; o nome real é `obterOpcoesFiltro`.
- O resumo também exclui lançamentos de "ajuste de saldo de importação" (`whereExcluiAjusteSaldoImportacao`), comportamento não previsto no card.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-187 (BUG-07) — Corrigir a edição de transação (recorrência e tags) — ✅ corrigido: `editarTransacao` valida as tags antes de gravar e grava campos + tags em `prisma.$transaction` (`atualizarComTags`); recorrência continua fora do `PATCH` (Scenarios 5 e 5b).
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
