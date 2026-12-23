# Backend — API de metas

- **Card:** PULSO-FEAT-018 · **Épico:** PULSO-EPIC-004 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-026 · RF-031 · RN-061

## User Story
Como usuário autenticado, quero criar, editar, listar, filtrar e excluir minhas metas financeiras e ver um resumo consolidado, para planejar meus objetivos em um só lugar.

## Critérios de Aceite (alto nível)
- [x] `GET /api/metas` lista paginada (ordem por `prazo` asc) com headers `X-Total-Count`, `X-Total-Pages`, `X-Current-Page`.
- [x] Filtros `status`, `tipo`, `busca` (nome, case-insensitive), `prazoInicio`, `prazoFim` (`YYYY-MM-DD`), `pagina`, `limite`.
- [x] `GET /api/metas/resumo` retorna totais, progresso médio, sugestão mensal, categorias, contadores por status e até 15 itens de atividade recente.
- [x] `POST /api/metas` cria meta (`201`) só com prazo futuro (RN-061); `tipo` é inferido quando omitido.
- [x] `PATCH /api/metas/:id` edita parcialmente; `valorAlvo` não pode ficar abaixo do `valorAtual`.
- [x] `DELETE /api/metas/:id` exclui a meta (`204`) com aportes em cascata; viagens vinculadas ficam com `metaId = null`.
- [x] Todas as rotas exigem autenticação e são restritas às metas do próprio usuário.
- [ ] `X-Total-Pages` coerente para qualquer `limite`: o schema não limita `limite`, o repositório corta em 100 e o service calcula páginas com o valor bruto.

## Fora de Escopo
- Cálculos de progresso, sugestão mensal, vencimento e reserva de emergência (PULSO-FEAT-019).
- Aportes e transições de status (PULSO-FEAT-020).
- Metas de grupo (`MetaGrupo`, épico Grupos).
