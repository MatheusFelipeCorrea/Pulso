# Backend — API de orçamentos

- **Card:** PULSO-FEAT-046 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-109 · RF-113 · RN-055

## User Story
Como usuário autenticado, quero definir, consultar, editar, remover e copiar limites mensais de gasto por categoria de despesa, para planejar quanto posso gastar em cada mês.

## Critérios de Aceite (alto nível)
- [x] `GET /api/orcamentos?mes=YYYY-MM` lista os orçamentos do mês (mês atual se omitido), ordenados pelo nome da categoria.
- [x] `GET /api/orcamentos/status` devolve resumo, categorias com limite (gasto, %, status) e `categoriasSemOrcamento`.
- [x] `POST /api/orcamentos` faz upsert em lote de `limites[]` e remove do mês as categorias fora da lista; lista vazia zera o mês.
- [x] `POST /api/orcamentos/copiar` copia origem → destino; `409` se o destino já tem orçamentos; `404` se a origem está vazia.
- [x] `DELETE /api/orcamentos/:id` remove um limite do próprio usuário (`204`); `404` se não existe ou é de outro usuário.
- [x] Categorias precisam ser `DESPESA` do usuário (`403` caso contrário).
- [x] Model `Orcamento` com `@@unique([usuarioId, categoriaId, mesReferencia])` e campos de rollover.
- [ ] Migration de criação da tabela `orcamentos`: não existe no repositório (só a migration de rollover, que faz `ALTER TABLE`).

## Fora de Escopo
- Cálculo de status/rollover (PULSO-FEAT-047) e alertas (PULSO-FEAT-048).
- Telas web (PULSO-FEAT-049 e PULSO-FEAT-050).
