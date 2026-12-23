# Tasks — Frontend — página e componentes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-138 | Frontend — DebtsPage e client | Página que orquestra abas, resumo, filtros, lista paginada, modais e toasts, com cancelamento de requisições obsoletas; client HTTP para todas as rotas de `/dividas`; utilitário de filtros por aba; rota, sidebar e título. | Web | `Codigo/Pulso/web/src/pages/DebtsPage.jsx`, `Codigo/Pulso/web/src/services/debtService.js`, `Codigo/Pulso/web/src/utils/debtFilters.js`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/config/sidebarNavigation.js`, `Codigo/Pulso/web/src/config/appRoutes.js` |
| PULSO-TASK-139 | Frontend — cards, modais, badges e CSS | Cards de resumo, abas, filtros, lista e card de dívida; modais de formulário, pagamento, quitar, reabrir, excluir e detalhes; badges de status, saldo no cliente e estilos responsivos. | Web | `Codigo/Pulso/web/src/components/features/debts/DebtCard.jsx`, `Codigo/Pulso/web/src/components/features/debts/DebtFormModal.jsx`, `Codigo/Pulso/web/src/components/features/debts/DebtPaymentModal.jsx`, `Codigo/Pulso/web/src/components/features/debts/DebtDetailsModal.jsx`, `Codigo/Pulso/web/src/utils/debtStatusUtils.js`, `Codigo/Pulso/web/src/utils/debtBalanceUtils.js`, `Codigo/Pulso/web/src/styles/debts.css` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js`, `Codigo/Pulso/web/tests/unit/services/debtService.test.js` | ⚠️ parcial |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/debtFilters.test.js`, `Codigo/Pulso/web/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js` | ⚠️ parcial |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js` | ⚠️ parcial |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/components/debtDetailsModal.test.js` | ⚠️ parcial |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- `getDebtStatusBadge` decide "quitada" pelo flag `divida.quitada`, enquanto lista e card usam `isDividaQuitada` (saldo efetivo); uma dívida com saldo zero e flag ainda falso mostraria badge de prazo até ser sincronizada pela API.
- O texto do `SettleDebtModal` diz que a dívida "só irá para Quitadas quando o total estiver pago", mas a ação sempre paga o saldo inteiro e quita na hora.
- ~~A página filtra de novo no cliente (`dividasVisiveis`) o que já veio filtrado da API; somado ao filtro pós-paginação do servidor, uma página pode exibir menos itens que o limite.~~ ✅ Corrigido em PULSO-TASK-210 (a API agora filtra no banco antes de paginar; o filtro do cliente virou só uma salvaguarda e não remove itens).
- ~~RN-080 (saldo líquido "me devem − eu devo") não é exibido; só os dois totais separados.~~ ✅ Corrigido em PULSO-TASK-212.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-210 (BUG-16b) — Corrigir a paginação da lista de dívidas — ✅ corrigido: a API devolve só as dívidas da aba (quitada/direção filtradas no banco) com `X-Total-Count` coerente, então a página do front não fica com menos itens que o limite.
- PULSO-TASK-212 (PRD-03) — Calcular e exibir o saldo líquido das dívidas (RN-080) — ✅ corrigido: `DebtSummaryCards` ganhou o terceiro card "Saldo líquido" (sinal, "A receber"/"A pagar"/"Tudo equilibrado"), usando `saldoLiquido` da API ou, na falta dele, a diferença dos totais.
