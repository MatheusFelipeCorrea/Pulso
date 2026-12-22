# QA — testes de divisão de despesas

- **Card:** PULSO-FEAT-063 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (cobre RF-115–120, RN-081–086 e RNF-016 do épico)

## User Story
Como time de desenvolvimento, quero suítes unitárias na API e no Web para rateio, pagamentos, lembrete e limpeza, para detectar regressões no módulo de Divisão de Despesas.

## Critérios de Aceite (alto nível)
- [x] `api/tests/unit/utils/expenseSplitUtils.test.js`: resto de centavos e soma personalizada.
- [x] `api/tests/unit/utils/expenseSplitMapper.test.js`: `mapDivisao`/`mapParticipante` e `pagador`.
- [x] `api/tests/unit/services/expenseSplitService.test.js`: criar, editar, excluir, pagar/despagar, resumo e lembrete.
- [x] `api/tests/unit/jobs/expenseSplitCleanupJob.test.js`: retenção de 180 dias.
- [x] `web/tests/unit/utils/expenseSplitUtils.test.js`: helpers de UI.
- [ ] Testes de rotas/controller (autenticação, isolamento por usuário, schemas Zod) e de componentes React: não existem.

## Fora de Escopo
- Testes de integração com banco real e E2E (não previstos no card).
