# Pagamentos, quitação e saldo

- **Card:** PULSO-FEAT-060 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-118 · RF-119 · RN-085

## User Story
Como organizador de despesas compartilhadas, quero marcar quem já pagou a sua parte e ver quanto me devem e quanto eu devo, para saber o saldo das minhas contas divididas.

## Critérios de Aceite (alto nível)
- [x] `PATCH /api/divisoes/:id/participantes/:participanteId/pagar` marca `PAGO` com `dataPagamento` e sincroniza o status da divisão.
- [x] `PATCH .../despagar` volta para `PENDENTE` e reabre a divisão se estava `QUITADA`.
- [x] RN-085: todos `PAGO` → `QUITADA` (com `quitadaEm`); desmarcar → `ATIVA` (`quitadaEm: null`).
- [x] Bloqueios: não pagar/despagar quem pagou a conta; não pagar duas vezes (nem despagar quem já está pendente).
- [x] `GET /api/divisoes/resumo` retorna `{ meDevem, euDevo, saldo, possuiDivisoes }` considerando só divisões `ATIVA`.

## Fora de Escopo
- Cancelamento de lembretes ao quitar (PULSO-FEAT-061).
- Exibição do resumo e botões na tela (PULSO-FEAT-062).
