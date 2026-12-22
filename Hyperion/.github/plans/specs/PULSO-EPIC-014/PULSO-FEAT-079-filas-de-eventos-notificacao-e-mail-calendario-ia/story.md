# Filas de eventos (notificação, e-mail, calendário, IA)

- **Card:** PULSO-FEAT-079 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #617
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-017 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como usuário do Pulso, quero que envios de e-mail, propagação de notificações e sincronizações com o Google Agenda aconteçam em segundo plano, para que minhas requisições respondam rápido e não falhem por causa desses efeitos colaterais.

## Critérios de Aceite (alto nível)
- [x] `emitEvent(fila, payload)` publica em `event.*` via `publishOrRun`; sem broker executa o handler na hora.
- [x] `event.email` envia os templates `verification` e `password-reset` pelo `emailProvider`.
- [x] `event.notification` é emitido após persistir a notificação (`emitEventSafely`, nunca rejeita) e repassa aos listeners de tempo real.
- [x] `event.calendar-sync` processa a ação `remove-event` (remoção do evento do lembrete no Google Agenda).
- [x] `event.ai-insights` existe com consumidor stub que só registra o recebimento.
- [x] Falha de e-mail não derruba a requisição: o `authService` captura o erro e registra aviso.
- [ ] Toda a sincronização com o Google Agenda fora da requisição: só a remoção usa a fila; a criação/atualização (`sincronizarLembrete`) continua síncrona.

## Fora de Escopo
- Geração real de insights por IA (Fase 4).
- Entrega via WebSocket (PULSO-FEAT-081).
