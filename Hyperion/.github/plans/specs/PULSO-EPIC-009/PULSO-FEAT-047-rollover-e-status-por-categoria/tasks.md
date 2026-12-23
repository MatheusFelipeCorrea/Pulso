# Tasks — Rollover e status por categoria

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-095 | Backend — budgetMapper e status de categoria | `mapOrcamento` (DTO com valores numéricos e defaults de rollover) e `calcularStatusCategoria` (normal/alerta/estourado), usados por listagem, status e salvar. | API | `Codigo/Pulso/api/src/utils/budgetMapper.js`, `Codigo/Pulso/api/src/services/budgetService.js` |
| PULSO-TASK-098 | Backend — budgetRolloverUtils (RN-170) | `calcularValorRollover` (sobra positiva se o mês anterior tinha rollover); integrado em `salvarOrcamentos` (só categoria nova) e em `copiarParaMes`. | API | `Codigo/Pulso/api/src/utils/budgetRolloverUtils.js`, `Codigo/Pulso/api/src/services/budgetService.js`, `Codigo/Pulso/api/src/repositories/budgetRepository.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto (ordenação e `calcularGastosPorCategoria` real sem teste) |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js`, `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` | ✅ coberto |

## Divergências entre card e código
- Ao salvar, a herança exige rollover ativo **no mês anterior** e no item enviado; ativar o toggle só no mês novo não herda nada. A RN-170 é ambígua sobre qual mês deve estar com rollover ativo.
- Na cópia, a sobra é calculada sobre o mês de **origem** escolhido, que não precisa ser o mês imediatamente anterior ao destino.
- "Renda planejada" usa `rendaMensalPlanejada` e, na falta dela, `valorSalario` (`userFinanceUtils`); o card cita só `rendaMensalPlanejada`.
- O `percentualUsado` exposto é arredondado a 1 casa, mas o `status` é calculado sobre o valor sem arredondar (ex.: 79,96% aparece como 80% com status `normal`). Desde a PULSO-TASK-203 o alerta também usa o valor exato (não dispara mais em 79,96%); a exibição arredondada a 1 casa foi mantida.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-203 (BUG-20) — Corrigir alertas e edição de limites do orçamento — ✅ corrigido: o alerta compara o percentual exato (gasto ÷ limite) com 80/100, sem o arredondamento usado na exibição.
