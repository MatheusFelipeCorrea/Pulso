# Tasks — Servidor Socket.IO com autenticação e salas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-161 | Backend — Socket.IO com JWT, salas e CORS | `initSocket(httpServer)` em `/api/socket.io` com middleware `authenticateSocket` (cookie → `auth.token` → Bearer), sala `user:{id}` automática, `chat:join`/`chat:leave` com checagem de membro, CORS compartilhado com o Express via `corsOrigins.js`, `getSocketStatus` e `closeSocket` no `shutdown`. | API | `Codigo/Pulso/api/src/realtime/socketServer.js`, `Codigo/Pulso/api/src/realtime/socketAuth.js`, `Codigo/Pulso/api/src/realtime/rooms.js`, `Codigo/Pulso/api/src/realtime/emitters.js`, `Codigo/Pulso/api/src/realtime/groupChatHandlers.js`, `Codigo/Pulso/api/src/config/corsOrigins.js`, `Codigo/Pulso/api/src/server.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/integration/realtime.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~**Segurança:** a associação ao grupo só é validada no `chat:join`; não há código que remova sockets da sala `group:{id}` quando um membro sai ou é removido do grupo, então ele continua recebendo `chat:message`/`group:updated` até desconectar ou recarregar a página.~~ — **Corrigido em PULSO-TASK-177:** `sairDoGrupo` e `removerMembroGrupo` chamam `removeUserFromGroup` (`socketsLeave`), retirando imediatamente todos os sockets do usuário da sala `group:{id}`.
- ~~**Segurança:** o JWT é verificado só no handshake; uma conexão aberta continua ativa depois que o access token (15 min) expira ou após logout em outra aba.~~ — **Corrigido em PULSO-TASK-170:** `socketServer` agenda desconexão no `exp` do access token (e bloqueia pacotes expirados), e `logoutUser`/`resetPassword` desconectam todos os sockets do usuário.
- ~~O handshake aceita qualquer JWT assinado com `JWT_SECRET` que tenha `sub` (não checa `type`), igual ao `authMiddleware` HTTP; isso inclui o token de troca OAuth (`type: 'oauth_exchange'`).~~ — **Corrigido em PULSO-TASK-170:** `authMiddleware` e `authenticateSocket` exigem `type === 'access'`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-170 (SEC-05) — Validar o tipo do JWT e revalidar a sessão do socket — ✅ corrigido: HTTP e Socket.IO exigem `type === 'access'` e conexões de socket são desconectadas ao expirar o token ou no logout.
- PULSO-TASK-177 (SEC-04) — Remover da sala do socket quem sai ou é removido do grupo — ✅ corrigido: `sairDoGrupo` e `removerMembroGrupo` removem os sockets do usuário da sala `group:{id}` antes de sinalizar atualização.
