# Backend — agregação GET /dashboard

- **Card:** PULSO-FEAT-006 · **Épico:** PULSO-EPIC-002 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-007 a RF-014 (dados)

## User Story
Como usuário autenticado, quero que o dashboard seja carregado por uma única chamada à API, para ver todos os blocos do meu resumo financeiro de forma rápida e consistente.

## Critérios de Aceite (alto nível)
- [x] `GET /api/dashboard` sem query usa o mês atual como referência.
- [x] `GET /api/dashboard?mes=YYYY-MM` usa o mês informado para resumo, série, categorias, últimas transações e orçamento.
- [x] Formato de mês inválido retorna `400` "Formato de mês inválido. Use YYYY-MM".
- [x] Request sem JWT válido retorna `401` (`authMiddleware`).
- [x] Payload contém `mes`, `saldoTotal`, `recursos`, `receitasDespesas`, `gastosPorCategoria`, `ultimasTransacoes`, `alertasOrcamento`, `metasAtivas`, `saudeFinanceira` (e ainda `resumoMes`).
- [x] Consultas em paralelo (`Promise.all`) reaproveitando `transactionService`, `budgetService`, `metaRepository` e `transportService`.
- [ ] "Todos os blocos refletem o mês histórico": `saldoTotal` e `recursos` são saldos acumulados de todas as transações (não do mês), e `metasAtivas` não depende do mês.

## Fora de Escopo
- Renderização dos widgets (PULSO-FEAT-007, 008, 009).
- Importação de extratos (PULSO-FEAT-010).
