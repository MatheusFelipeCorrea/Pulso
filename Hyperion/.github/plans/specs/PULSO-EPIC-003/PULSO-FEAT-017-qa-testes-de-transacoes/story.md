# QA — testes de transações

- **Card:** PULSO-FEAT-017 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-015

## User Story
Como time do Pulso, quero suítes unitárias na API e no Web cobrindo os fluxos críticos de transações, para detectar regressões em CRUD, filtros, recorrência e regras de vale antes de publicar.

## Critérios de Aceite (alto nível)
- [x] API: existem e cobrem o escopo previsto as suítes `transactionService`, `transactionFilterService`, `recurringTransactions`, `recursoCategoriaRules`, `categorySuggestionService` e `transactionMapper`.
- [x] Web: existem as suítes `transactionFilters`, `transactionValidation`, `transactionRecurrence`, `useTransactionFilterOptions` e `services/transactionService`.
- [x] Exclusão recorrente (mãe e filha) e validação VA/VR/VT estão cobertas.
- [ ] Não há testes de integração HTTP das rotas `/api/transacoes` nem testes de componentes da página de transações.
- [ ] Não verificado nesta spec se as suítes passam: os testes não foram executados (spec feita só por leitura de código).

## Fora de Escopo
- Testes E2E e de carga.
- Medição de cobertura (RNF-015) — não executada nesta spec.
