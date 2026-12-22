# Backend — API core de divisões

- **Card:** PULSO-FEAT-058 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-115 · RN-081 · RN-084

## User Story
Como usuário autenticado, quero criar, editar, listar e excluir despesas compartilhadas com participantes por nome livre, para registrar quem participou de cada conta e quem a pagou.

## Critérios de Aceite (alto nível)
- [x] `GET /api/divisoes/ativas` lista as divisões `ATIVA` do usuário (mais recentes primeiro).
- [x] `GET /api/divisoes/historico` lista as `QUITADA` paginadas (`pagina`, `limite` ≤ 50), com headers `X-Total-Count`, `X-Total-Pages` e `X-Current-Page`.
- [x] `POST /api/divisoes` cria a divisão com participantes e `pagoPor`, respondendo `201`.
- [x] `PATCH /api/divisoes/:id` edita; bloqueia divisão `QUITADA` e troca de participantes quando já houver pagamento manual.
- [x] `DELETE /api/divisoes/:id` só exclui `ATIVA` (`204`) e remove os lembretes vinculados antes.
- [x] Participantes por nome livre; o organizador "Você" é incluído automaticamente (RN-084).
- [x] Todas as rotas exigem autenticação e só enxergam divisões do próprio usuário.

## Fora de Escopo
- Algoritmo de rateio igual/personalizado (PULSO-FEAT-059).
- Pagar/despagar participantes e resumo de saldo (PULSO-FEAT-060).
- Lembrete de cobrança e job de limpeza (PULSO-FEAT-061).
