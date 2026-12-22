# Tasks — QA — testes de planejamento de compra

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-116 | QA — testes de planejamento de compra | 8 testes Jest de utils da API, 2 testes Jest do service (sobra de 3 meses e RN-093) e 6 testes Vitest dos utils do Web. | Testes | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js`, `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~A PULSO-TASK-116 promete cobrir "painel, CRUD, comprar" no service; só existem 2 testes (sobra e RN-093). `listarPainel`, `criarItem`, `editarItem`, `excluirItem`, `vincularMeta`, `desvincularMeta` e os erros de `marcarComprado` não têm teste.~~ ✅ Corrigido em PULSO-TASK-227 (Scenario 8); `vincularMeta` já tinha testes da PULSO-TASK-173.
- ~~Não há testes de integração HTTP do módulo (rotas, 401, isolamento por usuário)~~ ✅ Corrigido em PULSO-TASK-226; seguem sem teste `purchasePlanningMapper` isolado, `purchaseItemImageService` e componentes React (a página tem `purchasePlanningPage.test.jsx`).
- ~~O mock `itemBase` usa `categoria: 'TECNOLOGIA'`, valor fora do enum `CategoriaItemCompra` (inofensivo no teste, mas não representa dado real).~~ ✅ Corrigido em PULSO-TASK-228 (`ELETRONICOS`, para onde a migration `20260707220214` moveu `TECNOLOGIA`).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA — ✅ corrigido: `purchasePlanningService.test.js` cobre painel completo, criação (padrões, limites, meta junto), edição, exclusão, desvínculo, erros da compra e `404` para item de outro usuário (Scenario 8).
- PULSO-TASK-228 (TST-03) — Corrigir dados fora do domínio nos testes — ✅ corrigido: o `itemBase` de `purchasePlanningService.test.js` usa `ELETRONICOS`, valor real do enum `CategoriaItemCompra`.
