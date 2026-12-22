# Chat e notificações de grupo

- **Card:** PULSO-FEAT-043 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-102 · RN-120

## User Story
Como membro de um grupo, quero trocar mensagens no grupo e ser notificado sobre o que os outros fazem, para coordenar a viagem e as metas sem sair do Pulso.

## Critérios de Aceite (alto nível)
- [x] `GET /grupos/:id/mensagens?pagina=&limite=` devolve `{ mensagens, total, paginas, pagina }`, 20 por página por padrão (máx. 50), página mais recente primeiro e itens em ordem cronológica.
- [x] `POST /grupos/:id/mensagens` grava a mensagem (1–2000 caracteres, com trim) e responde 201 com o detalhe do grupo.
- [x] Só membros leem/enviam mensagens.
- [x] `grupoNotificationService` envia `GRUPO_ATIVIDADE` aos demais membros quando alguém entra, sai, é removido, adiciona pretensão, cria meta; e na exclusão do grupo (RN-120).
- [x] `META_ATINGIDA` (escopo `GRUPO`) vai para todos os membros, inclusive o autor do aporte.
- [x] Front: polling do chat a cada ~3 s, mesclando por `id` (`mesclarMensagensChat`) e só com a aba visível.

## Fora de Escopo
- Entrega em tempo real via Socket.IO (`chat:message`, `chat:typing`, `group:updated`) — PULSO-EPIC-014, Sprint-8.
- Limpeza de mensagens antigas (`excluirMensagensAntigas`).
- Edição/exclusão de mensagens.
