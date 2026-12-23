# QA — testes de orçamento mensal

- **Card:** PULSO-FEAT-051 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (cobre RF-109–114, RF-150, RN-055–060 e RN-170 indiretamente)

## User Story
Como time do Pulso, quero suítes unitárias de API e web para as regras críticas de orçamento, para detectar regressões em status, rollover, alertas, cópia e utilitários de tela.

## Critérios de Aceite (alto nível)
- [x] API: `unit/services/budgetService.test.js` (status, salvar, copiar 409/404, alertas e dedup).
- [x] API: `unit/utils/budgetRolloverUtils.test.js` (sobra positiva, estouro, inativo).
- [x] API: `unit/utils/budgetMapper.test.js` (normal/alerta/estourado).
- [x] API: `unit/jobs/budgetAlertJob.test.js` (execução do job).
- [x] Web: `unit/services/budgetService.test.js`, `unit/utils/budgetUtils.test.js`, `unit/utils/budgetFilterUtils.test.js`.
- [ ] Testes de rota/controller, repository e componentes React do módulo: não existem.

## Fora de Escopo
- Testes E2E e de integração com banco.
