# Spec BDD — Notificações em tempo real

## Feature: Entrega de notificações via WebSocket com polling de fallback

### Scenario 1: Notificação criada chega ao dono pela sala do usuário
Given o usuário `u1` conectado ao socket
When uma notificação é criada para `u1` e o evento `event.notification` é processado
Then o servidor emite `notification:new` com a notificação mapeada apenas para `user:u1`
And outros usuários conectados não recebem o evento
- **Evidência:** `Codigo/Pulso/api/tests/integration/realtime.test.js` › "entrega notification:new apenas na sala do usuário"; `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "publica a notificação criada para a camada de tempo real sem afetar o retorno"

### Scenario 2: Contador atualiza pelo evento sem duplicar e o polling para
Given o sino de notificações montado com o socket conectado
When chega `notification:new` com um `id` inédito
Then o contador é incrementado em 1 sem nova chamada HTTP
And se o mesmo `id` for entregue novamente, o contador ignora a duplicata
And nenhum intervalo de polling de 30 s fica ativo enquanto conectado
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` › "para o polling quando conecta e incrementa o contador pelo evento", "ignora reentrega de notification:new com o mesmo id no contador"

### Scenario 3: Lista recebe a notificação no topo sem duplicar
Given a lista de notificações não lidas carregada
When chega `notification:new` com um `id` novo, e depois o mesmo `id` de novo
Then o item mapeado é inserido no topo uma única vez e o total aumenta em 1
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` › "insere a notificação recebida no topo da lista sem duplicar"

### Scenario 4: Toast imediato para tipos suportados
Given `useNotificationToasts` ativo com `onToast`
When chega `notification:new` de um tipo mapeado (ex.: `ORCAMENTO_ESTOURADO` → `error`)
Then `onToast` é chamado com `{ variant, title, message }`
And tipos sem variante não geram toast
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` › "mostra toast imediato para notificação recebida pelo socket", "toastFromNotification ignora tipos sem toast"

### Scenario 5: Fallback de polling quando o socket desconecta
Given o socket conectado
When ocorre `disconnect`
Then o polling de 30 s volta para contador e toasts, e ao reconectar o contador é recarregado e o polling para de novo
- **Evidência:** `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` › "volta ao polling quando o socket desconecta"; `Codigo/Pulso/web/tests/unit/hooks/useNotifications.test.js` › "carrega contador e faz polling periódico"

### Scenario 6: Configuração do cliente de socket
Given as variáveis do front
When o cliente é criado
Then usa `VITE_WS_URL` (sem barra final) ou deriva a origem de `VITE_API_URL` removendo `/api`
And abre uma única conexão em `/api/socket.io` com `withCredentials: true` e `autoConnect: false`
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/socketClient.test.js` › "usa VITE_WS_URL quando definido", "deriva a origem de VITE_API_URL", "cria uma única conexão sob /api com credenciais"

### Scenario 7: Handshake não autorizado renova a sessão uma vez
Given o access cookie expirado
When o socket recebe `connect_error` com `unauthorized` (uma ou mais vezes)
Then o cliente faz um único `POST /auth/refresh` e reconecta; se o refresh falhar, segue só no polling
And erros de rede não disparam refresh
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/socketClient.test.js` › "renova a sessão uma vez e reconecta após handshake não autorizado", "ignora erros de rede sem tentar renovar a sessão"
