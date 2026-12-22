# Spec BDD — Servidor Socket.IO com autenticação e salas

## Feature: WebSocket autenticado por JWT com salas por usuário e por grupo

### Scenario 1: Conexão autenticada por cookie ou token do handshake
Given um access JWT válido assinado com `JWT_SECRET`, com `type: "access"` e `sub`
When o cliente conecta em `/api/socket.io` enviando o cookie `pulso_access` ou `auth.token`
Then a conexão é aceita, `socket.data.user` recebe `{ id, email, nome }` e o socket entra em `user:{id}`
And o status do servidor de socket é `up`
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "realtime (Socket.IO)" › "aceita o cookie de acesso e o token do handshake"

### Scenario 2: Handshake sem JWT é rejeitado (segurança)
Given um cliente sem cookie, sem `auth.token` e sem header `Authorization`
When tenta conectar
Then recebe `connect_error` com mensagem `unauthorized`
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "rejeita handshake sem JWT"

### Scenario 3: JWT inválido, expirado ou de outro tipo é rejeitado e sessão ativa é encerrada ao expirar ou no logout (segurança)
Given um token assinado com outro segredo, expirado, sem `sub` ou com `type` diferente de `"access"` (ex.: `oauth_exchange`)
When o cliente tenta conectar
Then recebe `connect_error` com mensagem `unauthorized`
And para um socket já conectado, quando o access token expira ou o usuário realiza logout, o servidor desconecta o socket (`io server disconnect`)
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "rejeita JWT assinado com outro segredo", "rejeita token de outro tipo (ex.: oauth_exchange ou sem type) e token já expirado no handshake", "desconecta o socket automaticamente quando o access token expira", "desconecta os sockets do usuário ao fazer logout"

### Scenario 4: Isolamento da sala do usuário (segurança)
Given dois usuários conectados, `u1` e `u2`
When um evento é emitido para `user:u1`
Then só o socket de `u1` recebe; `u2` não recebe nada
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "entrega notification:new apenas na sala do usuário"

### Scenario 5: Entrada na sala do grupo exige associação e saída/remoção retira da sala (permissão)
Given um usuário conectado
When emite `chat:join` com `{ grupoId }`
Then, se for membro, entra em `group:{grupoId}` e recebe ack `{ ok: true }`
And, se não for membro (ou `grupoId` inválido), recebe ack `{ ok: false, error: 'FORBIDDEN' }`; erro inesperado retorna `{ ok: false, error: 'INTERNAL' }`
And quando o usuário sai do grupo (`sairDoGrupo`) ou é removido (`removerMembroGrupo`), todos os seus sockets são retirados imediatamente de `group:{grupoId}` e deixam de receber `group:updated` e `chat:message`
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "não deixa quem não é membro entrar na sala do grupo", "membros recebem mensagens e o aviso de digitação do grupo", "retira da sala do grupo quem sai (sairDoGrupo) e quem é removido (removerMembroGrupo)"

### Scenario 6: CORS alinhado ao CORS_ORIGIN com credenciais
Given `CORS_ORIGIN` com uma ou mais origens, inclusive padrões com `*`
When o servidor de socket é criado
Then usa `corsOriginOption()` (mesma regra do Express: `*` vira `[a-zA-Z0-9-]+`) com `credentials: true` e transportes `websocket` e `polling`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `corsOrigins.js` nem da configuração de CORS do socket

### Scenario 7: Encerramento do servidor de socket
Given o servidor de socket ativo
When `closeSocket()` é chamado no `shutdown`
Then o listener de notificações é removido, os emissores passam a ignorar envios e o `io.close()` desconecta os clientes e fecha o `httpServer`
- **Evidência:** ⚠️ Lacuna: `closeSocket()` só é usado na limpeza de `Codigo/Pulso/api/tests/integration/realtime.test.js`, sem asserção
