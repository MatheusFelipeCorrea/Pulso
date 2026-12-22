# Backend — API de viagens

- **Card:** PULSO-FEAT-024 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-037 · RF-042 · RF-043 · RN-072 · RN-073

## User Story
Como usuário autenticado, quero criar, listar, editar e excluir várias viagens com destino, moeda local, data prevista e meta financeira opcional, para planejar minhas viagens dentro do Pulso.

## Critérios de Aceite (alto nível)
- [x] `GET /api/viagens` lista só as viagens do usuário (ordenadas por `dataPrevista`), com despesas, observações, meta resumida e `totalBrl`.
- [x] `GET /api/viagens/resumo` retorna `quantidadeViagens` e `totalPlanejadoBrl`.
- [x] `GET /api/viagens/:id` retorna o detalhe mapeado; viagem de outro usuário → `404`.
- [x] `GET /api/viagens/destinos?q=` busca no GeoNames (com `GEONAMES_USERNAME`) ou no catálogo local; `GET /api/viagens/origens` lista as origens BR.
- [x] `POST /api/viagens` exige data futura, moeda do catálogo e destino resolvido a partir da lista; responde `201`.
- [x] `PATCH /api/viagens/:id` edita parcialmente; `DELETE /api/viagens/:id` responde `204`.
- [x] Meta 1:1: `metaId` `@unique`; meta inexistente → `404`; meta já vinculada a outra viagem → `409`; exclusão da meta zera o vínculo (`onDelete: SetNull`, RN-073).
- [ ] Editar viagem com destino vindo do GeoNames: o schema de edição descarta `geonameId`/`source` e a revalidação do destino falha (ver Divergências).

## Fora de Escopo
- Pretensões e observações (PULSO-FEAT-025).
- Capa do destino e média de passagem (PULSO-FEAT-026).
- Viagens de grupo (`/api/grupos/:id/viagem`).
