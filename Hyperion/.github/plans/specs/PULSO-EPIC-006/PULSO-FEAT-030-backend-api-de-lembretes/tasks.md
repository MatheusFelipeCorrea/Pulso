# Tasks — Backend — API de lembretes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-061 | Banco de dados — Lembrete e config Google | Model `Lembrete` (hora padrão "10:00", recorrência mensal, `repetirCadaDias`, autorrelação de template), enums `AntecedenciaLembrete`/`CategoriaLembrete`, campos Google em `ConfiguracaoUsuario` e índices; migrations de recorrência, hora e check de `repetirCadaDias`. | Banco | `Codigo/Pulso/api/prisma/schema.prisma`, `Codigo/Pulso/api/prisma/migrations/20260609120000_lembrete_recorrencia`, `Codigo/Pulso/api/prisma/migrations/20260707165414_add_hora_lembrete`, `Codigo/Pulso/api/prisma/migrations/20260715160000_lembrete_repetir_cada_dias_check` |
| PULSO-TASK-062 | Backend — reminderRepository, mapper e categorias | Repository com busca escopada por `usuarioId`, listagem por período e próximos não pagos (máx. 50); `mapLembrete` com labels; 52 categorias em 11 grupos + mapa legado; mapas de antecedência em dias/minutos. | API | `Codigo/Pulso/api/src/repositories/reminderRepository.js`, `Codigo/Pulso/api/src/utils/reminderMapper.js`, `Codigo/Pulso/api/src/constants/reminderCategories.js`, `Codigo/Pulso/api/src/utils/reminderAntecedencia.js` |
| PULSO-TASK-063 | Backend — reminderService CRUD e marcar pago | CRUD com `aplicarSyncGoogle`, preservação do lembrete quando o sync falha na criação, re-sync na edição, `marcarComoPago` sem transação e remoção de evento via fila `CALENDAR_SYNC` (executa na hora sem broker). | API | `Codigo/Pulso/api/src/services/reminderService.js`, `Codigo/Pulso/api/src/messaging/consumers/calendarSyncConsumer.js` |
| PULSO-TASK-064 | Backend — reminderRoutes, controller e schemas | Rotas autenticadas `GET/POST /`, `PATCH/DELETE /:id`, `POST /:id/pagar` com validação Zod; montadas em `/api/lembretes`. | API | `Codigo/Pulso/api/src/routes/reminderRoutes.js`, `Codigo/Pulso/api/src/controllers/reminderController.js`, `Codigo/Pulso/api/src/schemas/reminderSchemas.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderMapper.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ⚠️ parcial (limite 1–28 sem teste) |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 5b | `Codigo/Pulso/api/tests/unit/schemas/reminderSchemas.test.js`, `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 6b | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/reminderService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~`repetirCadaDias` é citado como opcional no card, mas `criarLembreteSchema` e `atualizarLembreteSchema` não o declaram: o Zod descarta o campo e ele nunca chega ao service pela API de lembretes.~~ ✅ Corrigido em PULSO-TASK-190.
- ~~Na edição com `sincronizarGoogle: true` e Google desconectado, a API responde `400`, mas as alterações já foram gravadas antes do sync. Na criação, o mesmo cenário responde `201` com `sincronizado: false`; o comportamento é assimétrico.~~ ✅ Corrigido em PULSO-TASK-190 (falhas do Google com a conta conectada continuam sendo propagadas na edição).
- ~~`PATCH` aceita `pago` no corpo: marcar pago por essa rota não remove o evento Google, ao contrário de `POST /:id/pagar` (RN-099).~~ ✅ Corrigido em PULSO-TASK-190.
- ~~O filtro `?mes=` monta o intervalo com `new Date(ano, mes-1, 1)` no fuso do servidor, enquanto o restante do módulo usa os utilitários de fuso (`dateTimezone`); lembretes nas bordas do mês podem cair no mês vizinho.~~ ✅ Corrigido em PULSO-TASK-193.
- ~~Reativar um lembrete pago (`PATCH` com `pago: false`) não o re-sincroniza com o Google: o pagamento zera `sincronizado`/`googleEventId` e a edição só sincroniza quando o lembrete já estava sincronizado.~~ ✅ Corrigido em PULSO-TASK-237.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-190 (BUG-10) — Corrigir validação e sincronização da API de lembretes — ✅ corrigido: os schemas aceitam `repetirCadaDias` (inteiro positivo ou `null`) e a edição o grava; editar com Google desconectado responde `200` com `sincronizado: false`; `PATCH` com `pago: true` remove o evento do Google sem re-sincronizar.
- PULSO-TASK-193 (BUG-21) — Usar o fuso do app em datas de lembretes, calendário e metas — ✅ corrigido: o filtro `?mes=` usa `monthRangeInTimezone` (novo utilitário em `dateTimezone`) e o job de recorrência calcula o mês corrente com `todayInTimezone()`.
- PULSO-TASK-237 — Ressincronizar com o Google o lembrete reativado — ✅ corrigido: `atualizarLembrete` trata `pago: true → false` sem `sincronizarGoogle` como pedido de sync; com o Google conectado cria o evento de novo, desconectado só reativa, e falha do Google não derruba a reativação (responde `sincronizado: false`).
- PULSO-TASK-226 (TST-01) — Criar testes HTTP de autenticação e isolamento entre usuários — ✅ corrigido: `tests/integration/authIsolation.test.js` (supertest + repositórios mockados) cobre `401` sem token/token inválido nas rotas do módulo e `404` sem efeitos colaterais ao acessar recurso de outro usuário.
