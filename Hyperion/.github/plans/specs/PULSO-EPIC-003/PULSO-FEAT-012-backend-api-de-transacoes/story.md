# Backend — API de transações

- **Card:** PULSO-FEAT-012 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-015 · RF-016 · RF-022 · RF-023

## User Story
Como estudante usuário do Pulso, quero registrar, listar, filtrar, editar e excluir minhas receitas e despesas por uma API autenticada, para acompanhar meu fluxo financeiro e o saldo de cada recurso no período.

## Critérios de Aceite (alto nível)
- [x] `GET /api/transacoes` retorna lista paginada (padrão 10, máx. 100) com filtros de período, categoria, tipo, recurso e busca; totais em headers `X-Total-Count`, `X-Total-Pages`, `X-Current-Page`.
- [x] `GET /api/transacoes/resumo` retorna totais de receitas/despesas/saldo e `modo` (`fluxo`, `beneficio`, `conta` ou `carteira`).
- [x] `GET /api/transacoes/filtros` retorna categorias e tags do usuário + constantes (tipos, recursos, frequências, "até quando").
- [x] `POST /api/transacoes` cria transação (201) com validação Zod, data futura bloqueada (exceto recorrente) e side-effects (streak, notificação, gamificação, insight).
- [x] `PATCH /api/transacoes/:id` edita parcialmente (200); exige ao menos um campo.
- [x] `DELETE /api/transacoes/:id` exclui (204), aceitando `excluirFuturas` e `dataCorte`.
- [x] Todas as rotas exigem autenticação e só acessam transações do próprio usuário (404 para as demais).
- [ ] Edição de recorrência (`recorrente`/`regraRecorrencia`) via `PATCH` — o schema de edição não aceita esses campos (são descartados).

## Fora de Escopo
- Regras recurso × categoria e sugestão de categoria (PULSO-FEAT-013).
- Transferências (PULSO-FEAT-014) e geração/exclusão recorrente (PULSO-FEAT-015).
- Tela web (PULSO-FEAT-016).
