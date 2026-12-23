# Backend — API e painel de planejamento

- **Card:** PULSO-FEAT-052 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-133

## User Story
Como usuário do Pulso, quero cadastrar, editar, excluir e listar os itens que desejo comprar, com um painel resumido, para planejar minhas compras sem perder a visão do orçamento.

## Critérios de Aceite (alto nível)
- [x] `GET /api/planejamento-compra` retorna `resumo`, `itens` (status DESEJADO) e `comprados` (até 8 mais recentes)
- [x] Itens desejados ordenados por prioridade ALTA → MEDIA → BAIXA
- [x] `POST /api/planejamento-compra` cria item; infere a categoria pelo nome quando omitida; capitaliza o nome; defaults prioridade MEDIA, `simularParcelas` true, parcelas 12 (limitado a 1–48)
- [x] `PATCH /api/planejamento-compra/:id` edita parcialmente e bloqueia item COMPRADO
- [x] `DELETE /api/planejamento-compra/:id` exclui o item (204)
- [x] Resumo com `totalValor`, `totalItens`, `mediaImpactoRenda`, `rendaMensal`, `sobraMensal`, `categorias`, `dicas`
- [x] Todas as rotas exigem autenticação e escopo por `usuarioId`
- [x] Model `ItemPlanejamentoCompra` com enums `StatusItemCompra` e `CategoriaItemCompra` e migrations

## Fora de Escopo
- Fórmulas de sobra, tempo e parcelas (PULSO-FEAT-053)
- Vínculo com meta e "Comprei!" (PULSO-FEAT-054)
- Resolução e upload de imagem (PULSO-FEAT-055)
- Paginação do histórico de comprados (limitado a 8 no painel)
