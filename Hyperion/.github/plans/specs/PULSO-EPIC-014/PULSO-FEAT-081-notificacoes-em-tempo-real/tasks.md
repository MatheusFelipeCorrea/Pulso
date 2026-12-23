# Tasks — Notificações em tempo real

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-162 | Backend — emitir notification:new em tempo real | `criarNotificacao` emite `event.notification` (`emitEventSafely`); o `socketServer` assina `onNotificationCreated` e chama `emitToUser(usuarioId, 'notification:new', notificacao)`; emissores são best-effort (sem `io` ou em erro retornam `false`). | API | `Codigo/Pulso/api/src/services/notificationService.js`, `Codigo/Pulso/api/src/messaging/consumers/notificationConsumer.js`, `Codigo/Pulso/api/src/realtime/socketServer.js`, `Codigo/Pulso/api/src/realtime/emitters.js` |
| PULSO-TASK-163 | Frontend — useNotifications com WebSocket e fallback de polling | `socketClient` (singleton, `VITE_WS_URL`, refresh único em `unauthorized`), hooks `useSocketConnected`/`useSocketEvent` e `useNotifications` assinando `notification:new` com polling de 30 s só quando desconectado. | Web | `Codigo/Pulso/web/src/services/socketClient.js`, `Codigo/Pulso/web/src/hooks/useRealtime.js`, `Codigo/Pulso/web/src/hooks/useNotifications.js`, `Codigo/Pulso/web/src/components/layouts/NotificationBell/NotificationBell.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/integration/realtime.test.js`, `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js`, `Codigo/Pulso/web/tests/unit/hooks/useNotifications.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/services/socketClient.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/services/socketClient.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~O contador soma 1 a cada `notification:new` sem checar `id` (só a lista deduplica); uma reentrega do mesmo evento infla o contador até o próximo recarregamento.~~ — **Corrigido em PULSO-TASK-224:** `useNotificationCount` deduplica eventos por `id`.
- Com broker ativo, a entrega depende do consumidor de `event.notification` rodar no mesmo processo que o Socket.IO (válido com uma instância no Render; não funciona com consumidor separado).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-224 (BUG-22) — Deduplicar o contador de notificações em tempo real — ✅ corrigido: `useNotificationCount` registra os `id`s já recebidos em `notification:new` e ignora reentregas duplicadas.
