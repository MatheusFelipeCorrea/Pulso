# Tasks — Chat de grupo em tempo real

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-164 | Backend — eventos do chat de grupo (enviar, digitando, lido) | Handlers `chat:join`/`chat:leave` (com checagem de membro) e `chat:typing` (throttle 1,5 s, só para quem está na sala); `enviarMensagemGrupo` persiste pela API REST e emite `chat:message`; `grupoNotificationService` emite `group:updated`. | API | `Codigo/Pulso/api/src/realtime/groupChatHandlers.js`, `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/services/grupoNotificationService.js`, `Codigo/Pulso/api/src/schemas/grupoSchemas.js` |
| PULSO-TASK-165 | Frontend — GroupDetailPage com WebSocket (remover setInterval) | Página assina `chat:message`, `chat:typing` e `group:updated`; entra/sai da sala; intervalos de 3 s/30 s só sem conexão; `mesclarMensagensChat` deduplica por `id`; card do chat mostra "está digitando…". | Web | `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx`, `Codigo/Pulso/web/src/utils/groupDetailUtils.js`, `Codigo/Pulso/web/src/components/features/groups/detail/GroupDetailChatCard.jsx`, `Codigo/Pulso/web/src/hooks/useRealtime.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ⚠️ parcial (emissão testada via `emitToGroup`; REST e web sem teste) |
| Scenario 2 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ⚠️ parcial (throttle/TTL sem teste) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ⚠️ parcial (`404` do REST sem teste) |
| Scenario 5 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/hooks/useGroupChatRoom.test.js` | ⚠️ parcial (hook coberto; página sem teste) |
| Scenario 8 | `Codigo/Pulso/web/tests/unit/hooks/useGroupChatRoom.test.js` | ✅ coberto |

## Divergências entre card e código
- A PULSO-TASK-164 lista `chat:message` como evento de envio pelo socket com persistência via Prisma; o servidor não trata `chat:message` vindo do cliente. O envio segue pelo REST e o socket só distribui. O arquivo `src/services/groupChatService.js` citado não existe: a lógica está em `grupoService.js`.
- O evento de leitura ("lido") não foi implementado.
- ~~**Segurança:** membro que sai ou é removido do grupo (`sairDoGrupo`/`removerMembroGrupo`) não é retirado da sala `group:{id}` e continua recebendo mensagens até desconectar.~~ — **Corrigido em PULSO-TASK-177:** `removeUserFromGroup` retira os sockets do ex-membro da sala `group:{id}`.
- **Segurança:** membro que sai ou é removido do grupo (`sairDoGrupo`/`removerMembroGrupo`) não é retirado da sala `group:{id}` e continua recebendo mensagens até desconectar.
- ~~O front ignora o ack do `chat:join`: se a entrada for negada, a página não volta ao polling (fica sem atualização de chat até reconectar).~~ ✅ Corrigido em PULSO-TASK-181.
- Não há teste Vitest para `GroupDetailPage` nem para `mesclarMensagensChat`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-177 (SEC-04) — Remover da sala do socket quem sai ou é removido do grupo — ✅ corrigido: `sairDoGrupo` e `removerMembroGrupo` removem os sockets do usuário de `group:{id}` via `socketsLeave`.
- PULSO-TASK-181 (BUG-23) — Voltar ao polling quando o chat:join é negado — ✅ corrigido: novo hook `useGroupChatRoom` (em `useRealtime.js`) só marca a sala como ativa com ack `{ ok: true }`; a `GroupDetailPage` usa esse estado (e não só a conexão) para desligar os pollings de 3 s/30 s e emitir `chat:typing`.
