# Notificações em tempo real

- **Card:** PULSO-FEAT-081 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #618
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-019 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como usuário do Pulso, quero receber notificações na hora em que são criadas, com contador, lista e toast atualizados sem recarregar a página, para reagir rápido a alertas de orçamento, dívidas e grupos.

## Critérios de Aceite (alto nível)
- [x] Após persistir, a notificação segue por `event.notification` e o servidor emite `notification:new` para `user:{usuarioId}` (best-effort: falha de socket não afeta a criação).
- [x] `useNotificationCount` incrementa o contador ao receber `notification:new`.
- [x] `useNotificationList` insere a notificação no topo sem duplicar (por `id`) quando a lista é de não lidas.
- [x] `useNotificationToasts` mostra o toast imediato para tipos suportados.
- [x] Polling de 30 s (`POLL_MS`) só roda enquanto o socket está desconectado; ao reconectar o contador é recarregado.
- [x] `socketClient` usa `VITE_WS_URL` (ou deriva de `VITE_API_URL`), `withCredentials` e tenta um único `POST /auth/refresh` após handshake `unauthorized`.

## Fora de Escopo
- Push nativo / app mobile.
- Marcação de leitura em tempo real entre abas.
