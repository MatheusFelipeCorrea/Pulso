# Frontend — grupos lista e detalhe

- **Card:** PULSO-FEAT-044 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-088–102 · RF-095 · RF-101

## User Story
Como usuário do Pulso, quero ver meus grupos, criar, entrar e convidar pessoas, e acompanhar viagem, metas, membros e chat num painel do grupo, para gerir finanças compartilhadas numa só tela.

## Critérios de Aceite (alto nível)
- [x] `/groups` lista os grupos (`GroupList`/`GroupCard`), com estado vazio, CTA "Novo Grupo" e `GroupsJoinBanner`.
- [x] `CreateGroupModal` cria o grupo com foto opcional (`GroupImagePicker`) e, ao concluir, abre o `InviteGroupModal` do grupo criado.
- [x] `JoinGroupModal` formata o código como `PULSO-XXXX`, faz preview com debounce de 450 ms, mostra "Você já faz parte deste grupo" e entra/navega para o detalhe.
- [x] `InviteGroupModal`: copiar código e link, WhatsApp, Instagram (copia texto), compartilhamento nativo e QR code; renovar código só para admin no detalhe.
- [x] No card: o admin vê "Excluir" e o membro vê "Sair", ambos com modal de confirmação.
- [x] `/groups/join/:codigo` redireciona para `/groups?convite=<código>`, que abre o modal de entrada já preenchido.
- [x] `/groups/:id`: `GroupDetailHeader` (foto/editar/excluir só admin; sair para todos), `GroupDetailMembersCard` (gerenciar só admin), `GroupDetailTripCard` (pretensões, toggle RF-095, saldos, chips de passagem), `GroupDetailGoalCard` (metas e aportes) e `GroupDetailChatCard` ("Carregar mensagens anteriores").
- [x] Polling do detalhe a cada ~30 s e do chat a cada ~3 s.
- [ ] Editar e desvincular a viagem do grupo pela UI (a API e o client existem, mas nenhuma tela os usa).

## Fora de Escopo
- Tempo real (Socket.IO, indicador "digitando…") — PULSO-EPIC-014.
- Acerto de contas (`/expense-split`).
