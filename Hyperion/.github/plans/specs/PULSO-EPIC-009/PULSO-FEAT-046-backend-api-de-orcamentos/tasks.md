# Tasks — Backend — API de orçamentos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-093 | Banco de dados — model Orcamento | Model `Orcamento` (`limiteValor`, `rolloverAtivo`, `valorRollover`, unique usuário+categoria+mês, cascade em usuário/categoria) e migration que adiciona as colunas de rollover. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260714150000_add_orcamento_rollover/migration.sql` |
| PULSO-TASK-094 | Backend — budgetRepository e gastos do mês | Busca por usuário+mês (ordenada por nome), por id+usuário, contagem, upsert, remoção (unitária e fora da lista), cópia entre meses, `groupBy` de despesas no intervalo do mês e usuários distintos com orçamento. | API / Banco | `Codigo/Pulso/api/src/repositories/budgetRepository.js`, `Codigo/Pulso/api/src/utils/monthUtils.js` |
| PULSO-TASK-096 | Backend — budgetService core e rotas | `listarOrcamentos`, `obterStatusOrcamento`, `salvarOrcamentos` (valida DESPESA do usuário → `403`), `removerOrcamento` (`404`); schemas Zod; controller; rotas autenticadas montadas em `/orcamentos`. | API | `Codigo/Pulso/api/src/services/budgetService.js`, `Codigo/Pulso/api/src/schemas/budgetSchemas.js`, `Codigo/Pulso/api/src/controllers/budgetController.js`, `Codigo/Pulso/api/src/routes/budgetRoutes.js`, `Codigo/Pulso/api/src/routes/index.js` |
| PULSO-TASK-097 | Backend — copiar orçamento entre meses | `POST /orcamentos/copiar` com `copiarOrcamentoSchema`; `409` destino ocupado, `404` origem vazia, `200 { mesDestino, orcamentos, quantidadeCopiada }`. | API | `Codigo/Pulso/api/src/services/budgetService.js`, `Codigo/Pulso/api/src/repositories/budgetRepository.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js` | ✅ coberto (`copiarParaMes` testado na PULSO-TASK-236) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/middlewares/validateMiddleware.test.js` | ⚠️ parcial (schemas de orçamento sem teste) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |
| Scenario 9 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js` | ✅ coberto |
| Scenario 10b | `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js` | ✅ coberto |
| Scenario 11 | `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js`, `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~Não há migration que crie a tabela `orcamentos`~~ — ✅ corrigido (PULSO-TASK-183): `20260714140000_orcamentos_tabela` cria a tabela de forma idempotente; `prisma migrate deploy` agora sobe num Postgres vazio.
- ~~`salvarOrcamentos` faz os upserts e a remoção fora da lista sem transação: uma falha no meio deixa o mês parcialmente salvo.~~ ✅ Corrigido em PULSO-TASK-204
- ~~`copiarParaMes` faz os upserts do mês de destino sem transação: uma falha no meio deixa o mês parcialmente copiado.~~ ✅ Corrigido em PULSO-TASK-236
- `categoriaId` repetida no mesmo lote cai no `403` ("não pertence ao usuário"), mensagem enganosa para o caso.
- `DELETE /orcamentos/:id` existe, mas o web não o usa (a remoção acontece pelo `POST` com a lista sem a categoria).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-183 (BUG-02) — Fazer o histórico de migrations criar um banco do zero — ✅ corrigido: `init_ptbr` recriada (já aplicada nos bancos compartilhados, nunca versionada), `orcamentos_tabela` e `schema_gaps_idempotente` idempotentes, índice `viagens_meta_id_key` ajustado e CI bloqueante com checagem de drift
- PULSO-TASK-204 (BUG-15b) — Salvar o orçamento do mês em transação — ✅ corrigido: upserts e remoção fora da lista rodam em um único `prisma.$transaction` interativo (`budgetRepository.upsert`/`deletarForaDaLista` aceitam o cliente da transação); falha no meio desfaz tudo.
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
- PULSO-TASK-235 (BUG-21) — Concluir o BUG-21: usar o fuso do app no resumo do calendário, no Dashboard e nos orçamentos — ✅ corrigido: o mês corrente padrão (`mesAtualString`, usado em `?mes=` ausente e no job de alertas) vem de America/Sao_Paulo; `calcularGastosPorCategoria` usa `intervaloDoMesNoFuso`; o `mesReferencia` gravado não mudou.
- PULSO-TASK-236 — Gravar em transação: copiar orçamentos para outro mês e excluir aporte de meta — ✅ corrigido: `budgetRepository.copiarParaMes` grava os upserts do destino em um único `prisma.$transaction` (cliente `tx` repassado ao `upsert`); falha no meio desfaz a cópia (Scenario 10b). A parte de metas está na spec PULSO-FEAT-020.
