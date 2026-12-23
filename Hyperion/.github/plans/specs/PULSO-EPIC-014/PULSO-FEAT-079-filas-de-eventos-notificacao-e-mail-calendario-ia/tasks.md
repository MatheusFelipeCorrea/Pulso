# Tasks — Filas de eventos (notificação, e-mail, calendário, IA)

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-159 | Backend — event.notification e event.email | `events.js` com `emitEvent`/`emitEventSafely`/`registerEventConsumers`; `authService` envia e-mails via `event.email` (erro capturado e logado); `notificationService.criarNotificacao` emite `event.notification` após persistir; consumidores de e-mail e notificação (listeners de tempo real). | API | `Codigo/Pulso/api/src/messaging/events.js`, `Codigo/Pulso/api/src/messaging/consumers/emailConsumer.js`, `Codigo/Pulso/api/src/messaging/consumers/notificationConsumer.js`, `Codigo/Pulso/api/src/services/notificationService.js`, `Codigo/Pulso/api/src/services/authService.js` |
| PULSO-TASK-160 | Backend — event.calendar-sync e event.ai-insights (stub) | Consumidor de sincronização com a ação `remove-event`, usado pelo `reminderService` ao desligar a sincronização; consumidor stub de insights que só registra log. | API | `Codigo/Pulso/api/src/messaging/consumers/calendarSyncConsumer.js`, `Codigo/Pulso/api/src/messaging/consumers/aiInsightsConsumer.js`, `Codigo/Pulso/api/src/services/reminderService.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js`, `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js`, `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ⚠️ parcial (ação desconhecida sem teste) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ✅ coberto |

## Divergências entre card e código
- A PULSO-TASK-160 diz que "a sincronização com Google Agenda sai do caminho da requisição"; só a remoção (`remove-event`) foi para a fila. Criar/atualizar evento (`sincronizarLembrete`) segue síncrono na requisição.
- Sem broker, `removerEventoGoogle` usa `emitEvent` (não o `Safely`): falha do Google ao remover o evento ainda propaga para a requisição de lembrete.
- A PULSO-TASK-159 lista `src/providers/emailProvider.js` como "envio via consumidor"; na prática o desacoplamento está no `emailConsumer`, que mapeia o template para as funções já existentes do provedor.
- Nenhum ponto do código emite `event.ai-insights` ainda (fila e consumidor existem, sem produtor).
