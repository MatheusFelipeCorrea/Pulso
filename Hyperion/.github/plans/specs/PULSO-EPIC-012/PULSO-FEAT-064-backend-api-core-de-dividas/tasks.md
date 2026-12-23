# Tasks — Backend — API core de dívidas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-129 | Banco de dados — Divida e PagamentoDivida | Models `Divida` e `PagamentoDivida` (cascade ao excluir usuário/dívida), enum `DirecaoDivida` e índices por usuário, prazo e quitação. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260612120000_dividas/migration.sql`, `Codigo/Pulso/api/prisma/migrations/20260614120000_pagamentos_divida/migration.sql` |
| PULSO-TASK-130 | Backend — debtRepository e mappers | Repository Prisma com filtros dinâmicos, paginação, contadores, pagamentos, alertas e cleanup; `mapDivida` devolve valores em string com saldo calculado e `mapPagamento` formata pagamentos. | API | `Codigo/Pulso/api/src/repositories/debtRepository.js`, `Codigo/Pulso/api/src/utils/debtMapper.js`, `Codigo/Pulso/api/src/utils/debtPaymentMapper.js` |
| PULSO-TASK-132 | Backend — debtService CRUD e rotas | Service com criar/editar/listar/excluir e validações de datas e observação; schemas Zod; controller com headers de paginação; rotas montadas em `/api/dividas` com `authMiddleware`. | API | `Codigo/Pulso/api/src/services/debtService.js`, `Codigo/Pulso/api/src/schemas/debtSchemas.js`, `Codigo/Pulso/api/src/controllers/debtController.js`, `Codigo/Pulso/api/src/routes/debtRoutes.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto (service) |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/debtController.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

Mapper: `Codigo/Pulso/api/tests/unit/utils/debtMapper.test.js` cobre formatação, campos nulos, capitalização do nome e saldo com pagamentos parciais.

## Divergências entre card e código
- ~~Ao editar apenas `dataEmprestimo`, o `prazoDevolucao` já salvo não é revalidado; é possível ficar com prazo anterior à nova data do empréstimo.~~ ✅ Corrigido em PULSO-TASK-211.
- ~~`listarDividas` aplica um filtro em memória depois da paginação do banco, mas `total`/`X-Total-Count` vêm do `count` sem esse filtro: a página pode vir com menos itens que o `limite`.~~ ✅ Corrigido em PULSO-TASK-210.
- O código tem filtros não citados no card: `status` (`vencida`/`vence_breve`) e período de prazo (`prazoInicio`/`prazoFim`). O filtro "valor" do card é só ordenação (`ordenarValor`), não faixa de valor.
- O card da TASK-130 cita `contarPorAba` e o mapper de pagamento como parte do core; ambos existem, mas `contarPorAba` serve ao resumo (PULSO-FEAT-066).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-210 (BUG-16b) — Corrigir a paginação da lista de dívidas — ✅ corrigido: o controller passa os filtros convertidos pelo schema (no Express 5 `quitada` chegava como string e não filtrava no banco); antes de paginar, a coluna `quitada` das dívidas com pagamentos é alinhada ao saldo; o filtro em memória deixou de descartar tudo com `direcao=TODOS`.
- PULSO-TASK-211 (BUG-17) — Revalidar o prazo ao editar a data do empréstimo — ✅ corrigido: `editarDivida` valida o prazo já salvo contra a nova `dataEmprestimo` e responde `400` se ele ficar igual ou anterior (o prazo salvo não é alterado).
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários
- PULSO-TASK-231 (BUG-26) — Aplicar a validação de query string no Express 5 — ✅ corrigido: o `validateMiddleware` passou a entregar o `req.query` convertido a todas as rotas; o reparse do controller de dívidas (PULSO-TASK-210) ficou como salvaguarda e aceita a query já convertida.
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
