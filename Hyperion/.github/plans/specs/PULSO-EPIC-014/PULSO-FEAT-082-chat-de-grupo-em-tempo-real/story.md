# Chat de grupo em tempo real

- **Card:** PULSO-FEAT-082 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #618
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-019 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como membro de um grupo, quero ver as mensagens do chat e o aviso de "digitando" dos outros membros na hora, sem a página ficar consultando o servidor a cada poucos segundos, para conversar com o grupo de forma fluida.

## Critérios de Aceite (alto nível)
- [x] Mensagem enviada por `POST /api/grupos/:id/mensagens` é persistida (Prisma) e emitida como `chat:message` para `group:{grupoId}`.
- [x] `chat:typing` repassado só aos outros membros da sala, com throttle de 1,5 s; ignorado para quem não entrou na sala.
- [x] Alterações do grupo emitem `group:updated`, que dispara recarga silenciosa na página aberta.
- [x] `GroupDetailPage` entra/sai da sala (`chat:join`/`chat:leave`), mescla mensagens por `id` e mantém os `setInterval` (chat 3 s, grupo 30 s) apenas enquanto o socket está desconectado.
- [ ] Envio de mensagem pelo próprio socket (`chat:message` do cliente, previsto na PULSO-TASK-164): o envio continua só pela API REST.
- [ ] Evento de leitura ("lido", opcional no card): não implementado.

## Fora de Escopo
- Histórico paginado e limpeza do chat (já existentes; `chat-cleanup` em PULSO-FEAT-078).
- Múltiplas instâncias do Socket.IO.
