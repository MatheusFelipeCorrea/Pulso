# Frontend — edição de limites e estilos

- **Card:** PULSO-FEAT-050 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-109 · RF-113 · RF-150

## User Story
Como usuário autenticado, quero editar em lote os limites do mês, adicionar ou remover categorias e ligar o rollover de cada uma, vendo na hora se o total cabe na minha renda, para ajustar meu orçamento a qualquer momento.

## Critérios de Aceite (alto nível)
- [x] Adicionar e remover categorias de despesa no modal "Editar Limites de Orçamento".
- [x] Editar `limiteValor` com `InputMoney` e ligar/desligar `rolloverAtivo` com `Toggle` por categoria.
- [x] Prévia de total definido, renda mensal e sobra planejada, com aviso quando o total passa da renda.
- [x] Persistência por `POST /orcamentos` com `{ mesReferencia: "YYYY-MM-01", limites: [{ categoriaId, limiteValor, rolloverAtivo }] }`.
- [x] `budget.css` com regras responsivas (`@media`) e `BudgetTruncatedLabel` com tooltip para textos cortados.
- [x] Client `services/budgetService.js` e utilitários `budgetUtils` / `budgetFilterUtils`.
- [ ] Validação no cliente de limite maior que zero: não existe (o erro só vem da API).

## Fora de Escopo
- Página, resumo e listas (PULSO-FEAT-049).
- Cálculo do rollover no backend (PULSO-FEAT-047).
