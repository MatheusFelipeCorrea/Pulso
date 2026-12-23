# Widgets resumo e saúde financeira

- **Card:** PULSO-FEAT-009 · **Épico:** PULSO-EPIC-002 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-011 · RF-012 · RF-013 · RF-014

## User Story
Como usuário autenticado, quero ver minhas últimas transações, alertas de orçamento, metas ativas e um score de saúde financeira no dashboard, para agir rapidamente sobre o que precisa de atenção.

## Critérios de Aceite (alto nível)
- [x] Lista das últimas transações do mês (até 25) com descrição, data, tipo, categoria e valor colorido por tipo; link "Ver todas as transações" (`/transactions`).
- [x] Banner "Orçamento do mês" com cards para categorias ≥80% do limite; destaque `is-over` para ≥100% ou status `estourado`.
- [x] Até 4 metas ATIVAS com % de progresso, valor atual/meta e link para `/goals`.
- [x] Score 0–100 com label Atenção (≤40) / Regular / Bom (≥61) / Excelente (≥81), mensagem e checklist (fluxo, orçamento, metas).
- [x] Estados vazios amigáveis para transações e metas.
- [ ] Link dos alertas para `/budget?mes=`: o código aponta para `/budget` sem o mês.

## Fora de Escopo
- Cálculo do status de orçamento (`budgetService`) e CRUD de metas (outros épicos).
