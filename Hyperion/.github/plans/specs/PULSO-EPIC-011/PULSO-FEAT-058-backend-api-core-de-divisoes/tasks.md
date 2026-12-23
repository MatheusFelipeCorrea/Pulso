# Tasks — Backend — API core de divisões

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-117 | Banco de dados — Divisao e participantes | Models `Divisao` e `DivisaoParticipante` (valores em `Decimal(12,2)`, cascade ao excluir), enums `TipoRateioDivisao`, `StatusDivisao`, `StatusParticipanteDivisao` e relação N:N `Lembrete.divisaoParticipantes`. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260714163000_add_expense_split_module/migration.sql`, `Codigo/Pulso/api/prisma/migrations/20260715130000_lembrete_divisao_m2m/migration.sql` |
| PULSO-TASK-118 | Backend — expenseSplitRepository e mapper | Repository Prisma (CRUD filtrado por `usuarioId`, ativas, histórico paginado com `limite` ≤ 50, substituição transacional de participantes, lembretes vinculados, limpeza) e mapper que converte `Decimal` em número, força o nome "Você" do organizador e deriva `pagador`. | API / Banco | `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js`, `Codigo/Pulso/api/src/utils/expenseSplitMapper.js` |
| PULSO-TASK-120 | Backend — service CRUD e rotas | `criarDivisao`, `editarDivisao`, `listarAtivas`, `listarHistorico`, `excluirDivisao` com `construirParticipantes`; schemas Zod; controller; rotas autenticadas montadas em `/api/divisoes`. | API | `Codigo/Pulso/api/src/services/expenseSplitService.js`, `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js`, `Codigo/Pulso/api/src/controllers/expenseSplitController.js`, `Codigo/Pulso/api/src/routes/expenseSplitRoutes.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js`, `Codigo/Pulso/api/tests/unit/utils/expenseSplitMapper.test.js` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ⚠️ parcial (schemas Zod sem teste) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ⚠️ parcial (DELETE; PATCH e listagens sem teste de rota) |
| Scenario 8 | `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~Editar participantes apaga e recria todas as linhas (`substituirParticipantes`); os vínculos N:N com lembretes de cobrança caem em cascata e o lembrete ativo fica órfão no calendário (não é removido nem cancelado), ao contrário do cuidado tomado em `excluirDivisao`.~~ ✅ Corrigido em PULSO-TASK-194 (os lembretes vinculados são removidos antes de recriar as linhas).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-194 (BUG-12) — Corrigir a edição da divisão de despesas — ✅ corrigido: `editarDivisao` remove os lembretes de cobrança vinculados antes de recriar os participantes; o web deixou de reenviar participantes e de apagar ícone/cor sem necessidade.
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
