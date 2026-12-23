# Spec BDD — Filas de eventos (notificação, e-mail, calendário, IA)

## Feature: Efeitos colaterais desacoplados por filas de eventos

### Scenario 1: E-mail sem broker é enviado na hora
Given o broker indisponível
When `emitEvent('event.email', { template: 'verification' | 'password-reset', email, token })` é chamado
Then o handler executa imediatamente `sendVerificationEmail` ou `sendPasswordResetEmail` com `(email, token)`
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "sem broker envia o e-mail de verificação na hora", "mapeia o template de recuperação de senha"

### Scenario 2: Com broker o evento é apenas publicado
Given o broker com status `up`
When um evento é emitido
Then a mensagem é publicada na fila `${prefix}.event.*` e o handler não roda no caminho da requisição
And o consumidor da fila executa o handler em segundo plano, com retry e DLQ
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "com broker apenas publica, sem executar o handler", "registra um consumidor para cada fila de evento"

### Scenario 3: Falha de e-mail não derruba o cadastro
Given o broker indisponível e o provedor de e-mail falhando
When o usuário se cadastra (ou pede reenvio de verificação / recuperação de senha)
Then `emitEvent` rejeita, o `authService` captura o erro e registra "Falha ao enviar email de verificação para <email>: ..."
And o usuário é mantido e a requisição conclui
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "sem broker a falha do e-mail propaga para o chamador (comportamento atual)"; `Codigo/Pulso/api/tests/unit/authService.test.js` › "registerUser" › "mantém usuário se envio de email falhar"

### Scenario 4: Template de e-mail desconhecido
Given um evento de e-mail com template fora de `verification`/`password-reset`
When o handler processa o evento
Then rejeita com "Template de e-mail desconhecido: <template>" (com broker, segue retry e cai na DLQ)
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "rejeita template desconhecido"

### Scenario 5: Notificação persistida é propagada sem afetar a resposta
Given `criarNotificacao` persistiu uma notificação
When `emitEventSafely('event.notification', { usuarioId, notificacao })` é disparado (sem `await`)
Then cada listener registrado em `onNotificationCreated` recebe o payload; erro de listener só gera aviso
And `emitEventSafely` nunca rejeita (resolve `null` em erro) e o retorno de `criarNotificacao` não muda
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "entrega notificações criadas aos listeners de tempo real", "emitEventSafely nunca rejeita"; `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "publica a notificação criada para a camada de tempo real sem afetar o retorno"

### Scenario 6: Remoção de evento no Google Agenda pela fila
Given um lembrete com `googleEventId` cuja sincronização é desligada
When o `reminderService` emite `event.calendar-sync` com `{ action: 'remove-event', usuarioId, googleEventId }`
Then o consumidor chama `removerEventoLembrete(usuarioId, googleEventId)`
And qualquer outra ação rejeita com "Ação de sincronização desconhecida: <ação>"
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "remove evento do Google Agenda pela fila de sincronização" (⚠️ Lacuna: ação desconhecida sem teste)

### Scenario 7: Fila de insights de IA com consumidor stub
Given um evento `event.ai-insights` com `usuarioId`
When o consumidor processa
Then apenas registra "Evento de insights recebido para o usuário <id> (stub)" e resolve sem efeito
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "stub de insights apenas registra o recebimento"
