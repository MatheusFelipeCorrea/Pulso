# Tasks — Cálculos — sobra, tempo e parcelas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-107 | Backend — purchasePlanningUtils | Funções puras de parcela, comprometimento e nível, meses para comprar, inferência de categoria por regex, labels de categoria e 12 dicas com rotação por dia do ano. | API | `Codigo/Pulso/api/src/utils/purchasePlanningUtils.js` |
| PULSO-TASK-109 | Backend — sobra mensal e contexto financeiro | Agregação de receitas/despesas por mês (`groupBy`), média de 3 meses com piso 0, renda via `obterRendaMensalPlanejada` com fallback nas receitas do mês e montagem do resumo do painel. | API | `Codigo/Pulso/api/src/services/purchasePlanningService.js`, `Codigo/Pulso/api/src/utils/userFinanceUtils.js`, `Codigo/Pulso/api/src/utils/purchasePlanningMapper.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ⚠️ parcial |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ⚠️ parcial |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` | ⚠️ parcial (só web) |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~RN-091 fala em comprometimento **total** de parcelas > 30%; o resumo calcula `mediaImpactoRenda` como **média** dos percentuais por item (com `simularParcelas`), o que subestima o impacto somado de vários itens.~~ — Corrigido em PULSO-TASK-206 (`montarResumo` calcula e retorna `totalImpactoRenda` somando as parcelas simuladas sobre a renda mensal).
- A sobra inclui o mês atual (parcial) na média de 3 meses, o que pode reduzir a sobra no início do mês.
- `rendaMensal` usa `rendaMensalPlanejada ?? valorSalario` e, se 0, as receitas do mês atual; o card só cita `obterRendaMensalPlanejada`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-206 (PRD-02) — Corrigir o alerta de impacto da compra (RN-091) — ✅ corrigido: resumo inclui `totalImpactoRenda` com a soma das parcelas simuladas sobre a renda e o alerta global usa o limiar acima de 30%.
