# Servidor Socket.IO com autenticação e salas

- **Card:** PULSO-FEAT-080 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #618
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-019 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como usuário autenticado do Pulso, quero uma conexão em tempo real segura com a API, organizada por salas do meu usuário e dos meus grupos, para receber atualizações instantâneas apenas do que me pertence.

## Critérios de Aceite (alto nível)
- [x] Socket.IO no mesmo `http.Server` da API, em `path: /api/socket.io` (para receber o cookie `pulso_access`, que tem `path=/api`).
- [x] Handshake exige JWT válido (cookie `pulso_access`, depois `auth.token`, depois `Authorization: Bearer`); sem token ou inválido → erro `unauthorized` com `data.code = 'UNAUTHORIZED'`.
- [x] Entrada automática em `user:{id}`; `chat:join` em `group:{grupoId}` só para membros (`grupoRepository.buscarMembro`), senão ack `{ ok: false, error: 'FORBIDDEN' }`.
- [x] CORS com as mesmas origens do Express (`CORS_ORIGIN`, padrões `*`) e `credentials: true`.
- [x] Transportes `websocket` e `polling` (fallback long-polling atrás do proxy do Render).
- [x] `closeSocket()` chamado no `shutdown` do `server.js`.
- [ ] Revalidação de acesso durante a conexão: o JWT só é checado no handshake e a associação ao grupo só no `chat:join`.

## Fora de Escopo
- Socket.IO Redis adapter / múltiplas instâncias.
- Eventos de negócio (notificações em PULSO-FEAT-081, chat em PULSO-FEAT-082).
