# Spec BDD — Chat de grupo em tempo real

## Feature: Mensagens e digitação do grupo via WebSocket com fallback de polling

### Scenario 1: Mensagem enviada chega aos membros conectados
Given Ana e Bia, membros do grupo `g1`, conectadas e na sala `group:g1`
When Ana envia `POST /api/grupos/g1/mensagens` com `{ conteudo }`
Then a mensagem é persistida e o servidor emite `chat:message` com `{ grupoId, mensagem: { id, usuarioId, nome, urlAvatar, conteudo, criadoEm } }` para `group:g1`
And a página de Bia mescla a mensagem por `id` (ordenada por `criadoEm`) e remove Ana da lista de "digitando"
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "membros recebem mensagens e o aviso de digitação do grupo" (⚠️ Lacuna: `enviarMensagemGrupo` e a mescla no web sem teste)

### Scenario 2: Aviso de digitação para os outros membros
Given Ana e Bia na sala `group:g1`
When Ana digita no campo do chat e o front emite `chat:typing` `{ grupoId: 'g1', digitando: true }`
Then Bia recebe `chat:typing` com `{ grupoId, usuarioId, nome, digitando: true }` e Ana não recebe o próprio evento
And o servidor ignora novos avisos de Ana por 1,5 s; no front o aviso some após 4 s sem atualização ("<nome> está digitando…")
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "membros recebem mensagens e o aviso de digitação do grupo" (⚠️ Lacuna: throttle e TTL do front sem teste)

### Scenario 3: Mensagem vazia ou longa demais
Given um membro do grupo
When envia `conteudo` vazio (após `trim`) ou com mais de 2000 caracteres
Then a API responde `400` ("Mensagem não pode estar vazia" para vazio; o limite de 2000 é validado no schema Zod e no service)
And o campo do front já limita a digitação com `maxLength={2000}`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Quem não é membro ou deixou de ser membro não envia nem recebe eventos da sala (permissão)
Given um usuário que não participa do grupo `g1`
When envia `POST /api/grupos/g1/mensagens` ou emite `chat:join { grupoId: 'g1' }`
Then a API responde `404` "Grupo não encontrado" e o socket recebe ack `{ ok: false, error: 'FORBIDDEN' }`
And quando um membro sai do grupo (`sairDoGrupo`) ou é removido (`removerMembroGrupo`), seus sockets saem da sala `group:g1` e não recebem mais `chat:message` nem `group:updated`
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "não deixa quem não é membro entrar na sala do grupo", "retira da sala do grupo quem sai (sairDoGrupo) e quem é removido (removerMembroGrupo)" (⚠️ Lacuna: `404` do REST sem teste)

### Scenario 5: Digitação de quem não está na sala é ignorada (segurança)
Given um usuário conectado que não entrou em `group:g2`
When emite `chat:typing { grupoId: 'g2' }`
Then nenhum membro de `g2` recebe o evento
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "ignora digitação de quem não entrou na sala"

### Scenario 6: Atualização do grupo recarrega a página aberta
Given um membro com o grupo aberto e conectado
When outro membro gera atividade no grupo (ex.: entrar no grupo, meta atingida)
Then o servidor emite `group:updated { grupoId, actorId }` e a página recarrega os dados do grupo silenciosamente
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Fallback de polling quando desconectado
Given a `GroupDetailPage` aberta
When o socket está desconectado
Then o chat é sincronizado a cada 3 s (apenas com a aba visível) e o grupo a cada 30 s
And ao conectar a página emite `chat:join` e, só depois do ack `{ ok: true }`, os intervalos são removidos e o histórico recente é sincronizado uma vez
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useGroupChatRoom.test.js` › "só considera a sala ativa depois do ack { ok: true }", "ao desconectar volta a inativa e sai da sala" (⚠️ Lacuna: `GroupDetailPage.jsx` em si sem teste)

### Scenario 8: Entrada na sala negada mantém o polling (PULSO-TASK-181)
Given a `GroupDetailPage` aberta e o socket conectado
When o servidor responde ao `chat:join` com ack `{ ok: false }` (ex.: `FORBIDDEN` ou `INTERNAL`) ou ainda não respondeu
Then a sala é considerada inativa e os intervalos de 3 s (chat) e 30 s (grupo) continuam ativos
And o front não emite `chat:typing` enquanto a sala não estiver confirmada
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useGroupChatRoom.test.js` › "ack negado mantém a sala inativa (o chamador segue no polling)"
