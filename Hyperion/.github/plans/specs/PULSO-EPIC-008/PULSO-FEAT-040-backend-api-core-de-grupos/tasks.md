# Tasks — Backend — API core de grupos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-081 | Banco de dados — Grupo e MembroGrupo | Models `Grupo` (código `@unique`, `urlImagem`, `modoDivisao`) e `MembroGrupo` (`@@unique([grupoId, usuarioId])`), enums `PapelGrupo` (ADMIN, MEMBRO) e `ModoDivisaoGrupo` (PRETENSAO, IGUAL); exclusão em cascata. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260617140000_grupos/migration.sql`, `Codigo/Pulso/api/prisma/migrations/20260714134549_add_modo_divisao_grupo/migration.sql` |
| PULSO-TASK-082 | Backend — grupoRepository e grupoMapper | Repository Prisma (lista por membro, detalhe filtrado por membro, criação transacional com ADMIN, membros); mappers resumo/detalhe/preview com `imagemExibicao` = foto → capa da viagem. | API | `Codigo/Pulso/api/src/repositories/grupoRepository.js`, `Codigo/Pulso/api/src/utils/grupoMapper.js` |
| PULSO-TASK-083 | Backend — grupoService core e convites | CRUD, preview/entrar por código normalizado, renovação de código, schemas Zod, rotas e rate limit de 20 req/min por usuário. | API | `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/routes/grupoRoutes.js`, `Codigo/Pulso/api/src/controllers/grupoController.js`, `Codigo/Pulso/api/src/schemas/grupoSchemas.js`, `Codigo/Pulso/api/src/middlewares/grupoInviteRateLimit.js` |
| PULSO-TASK-084 | Backend — membros, sair e papéis | Sair (bloqueio do único admin, exclusão se último membro), remover membro e alterar papel (bloqueio de rebaixar o último admin), com notificação aos demais. | API | `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/services/grupoNotificationService.js` |
| PULSO-TASK-085 | Backend — upload imagem do grupo | Multer em memória (campo `imagem`, 2 MB, JPG/PNG/WEBP) e storage em Vercel Blob ou disco local; endpoint restrito a admin. | API | `Codigo/Pulso/api/src/middlewares/grupoImageUploadMiddleware.js`, `Codigo/Pulso/api/src/services/grupoImageStorageService.js`, `Codigo/Pulso/api/prisma/migrations/20260617150000_grupo_imagem/migration.sql` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` | ⚠️ parcial (só normalização/regex) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/grupoImageStorageService.test.js` | ✅ coberto (validação e storage local; middleware e regra de admin sem teste) |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~O card do TASK-081 cita o enum `ModoDivisaoGrupo` com `DIVISAO_IGUAL`; o código usa `IGUAL`.~~ ✅ Corrigido em PULSO-TASK-230.
- ~~Status inconsistente para não membro: `GET /grupos/:id` responde 404, mas ações de admin respondem 403 "Você não participa deste grupo", o que revela que o grupo existe.~~ ✅ Corrigido em PULSO-TASK-179.
- ~~`imagemExibicao` não devolve gradiente: quando não há foto nem capa da viagem, a API retorna `null` e o fallback visual fica no front.~~ ✅ Corrigido em PULSO-TASK-230 (PULSO-TASK-082).
- ~~`PATCH /grupos/:id` também aceita `urlImagem` (URL http/https; `null` remove a foto e volta para a capa da viagem). Isso não está no card.~~ ✅ Corrigido em PULSO-TASK-230.
- `excluirGrupo` notifica os membros (RN-120), mas apenas após o delete e sem link para o grupo; quando o último membro sai, o grupo é excluído sem notificação (não há outros membros).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-179 (SEC-12) — Padronizar a resposta para quem não é membro do grupo — ✅ corrigido: `buscarMembroAdmin` (e o guarda de `sairDoGrupo`) respondem 404 "Grupo não encontrado" para não membro, igual ao `GET`; membro comum continua com 403 nas ações de admin.
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-TASK-081 e PULSO-FEAT-041 usam `IGUAL`; PULSO-TASK-082 descreve o `null` de `imagemExibicao`; PULSO-FEAT-040 documenta `urlImagem` no `PATCH /grupos/:id`.
