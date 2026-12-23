# Tasks — Frontend — página de transações

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-033 | Frontend — TransactionsPage, filtros e listagem | Página que orquestra filtros pendentes/ativos, fetch paralelo cancelável de lista + resumo, paginação de 10 itens, cards de resumo por modo e lista agrupada por data; serviço HTTP e utils de filtros. | Web | `Codigo/Pulso/web/src/pages/TransactionsPage.jsx`, `Codigo/Pulso/web/src/components/features/transactions/TransactionFilters.jsx`, `Codigo/Pulso/web/src/components/features/transactions/TransactionList.jsx`, `Codigo/Pulso/web/src/components/features/transactions/TransactionSummaryCards.jsx`, `Codigo/Pulso/web/src/services/transactionService.js`, `Codigo/Pulso/web/src/utils/transactionFilters.js`, `Codigo/Pulso/web/src/App.jsx` |
| PULSO-TASK-034 | Frontend — TransactionFormModal | Modal create/edit com toggle Receita/Despesa/Transferência, valor, data, categoria ou destino, descrição, recurso, tags inline, recorrência e sugestão de categoria com debounce; validações client-side. | Web | `Codigo/Pulso/web/src/components/features/transactions/TransactionFormModal.jsx`, `Codigo/Pulso/web/src/utils/transactionValidation.js`, `Codigo/Pulso/web/src/utils/transactionRecurrence.js` |
| PULSO-TASK-035 | Frontend — exclusão e estilos transactions.css | `DeleteTransactionModal` com confirmação simples ou opções de série recorrente; folha de estilos da página (lista, filtros, modais) com breakpoints de 1024px e 768px, importada globalmente em `main.jsx`. | Web | `Codigo/Pulso/web/src/components/features/transactions/DeleteTransactionModal.jsx`, `Codigo/Pulso/web/src/utils/confirmDeleteMessages.js`, `Codigo/Pulso/web/src/styles/transactions.css`, `Codigo/Pulso/web/src/main.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/services/transactionService.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js`, `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js`, `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 7 | — | ⚠️ lacuna |

Nenhum componente da página (`TransactionsPage`, `TransactionFormModal`, `TransactionList`, `TransactionSummaryCards`, `DeleteTransactionModal`) tem teste de renderização/interação.

## Divergências entre card e código
- Card fala em "botões Filtrar/Limpar"; a UI tem um único botão que alterna entre "Filtrar" e "Limpar filtros".
- O `DatePicker` do formulário não limita datas futuras; o bloqueio de data futura (não recorrente) só acontece na API.
- ~~No modo edição o checkbox "Repetir automaticamente" é exibido, mas a recorrência não é alterada pela API (campo descartado no `PATCH`).~~ ✅ Corrigido em PULSO-TASK-187: o checkbox só aparece na criação; na edição de série há um aviso.
- ~~Existem arquivos vazios legados (ex.: `Codigo/Pulso/web/src/pages/Transactions.jsx`, `Codigo/Pulso/web/src/hooks/useTransactions.js`, pastas `TransactionForm/`, `TransactionItem/`) que não fazem parte da implementação real.~~ ✅ Corrigido em PULSO-TASK-229.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-187 (BUG-07) — Corrigir a edição de transação (recorrência e tags) — ✅ corrigido: `TransactionFormModal` esconde "Repetir automaticamente" no modo edição, mostra aviso para transações de série e não envia `recorrente`/`regraRecorrencia` no `PATCH` (Scenario 5).
- PULSO-TASK-229 (TST-04) — Remover arquivos vazios legados do web — ✅ corrigido: removidos `pages/Transactions.jsx`, `hooks/useTransactions.js`, `store/slices/transactionSlice.js`, `schemas/transactionSchemas.js` e as subpastas vazias de `components/features/transactions/` (0 bytes, sem import); guarda em `tests/unit/legacyEmptyFiles.test.js`.
