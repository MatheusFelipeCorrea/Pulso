# Tasks — QA — testes de metas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-048 | QA — testes unitários de metas | API: 10 casos no `metaService` (criação, aportes, conclusão, reserva, exclusão de aporte) e 3 casos de `calcSugestaoReservaEmergencia`. Web: smoke da página e do card, 6 casos de ícone e 2 casos do service de sugestão de reserva. | Testes | `Codigo/Pulso/api/tests/unit/services/metaService.test.js`, `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js`, `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/components/goalCard.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/goalIconRules.test.js`, `Codigo/Pulso/web/tests/unit/services/metaService.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto (notificação não verificada) |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js`, `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js`, `Codigo/Pulso/web/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/goalIconRules.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/components/goalCard.test.jsx` | ⚠️ parcial (só smoke) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ⚠️ parcial (`calcularResumo` sem teste) |

## Divergências entre card e código
- ~~`metaBalanceUtils.test.js` deveria cobrir progresso, sugestão mensal, vencimento e reserva; cobre só a reserva.~~ ✅ Corrigido em PULSO-TASK-227.
- `goalsPage.test.jsx` deveria cobrir render e abas; só verifica o título.
- `goalCard.test.jsx` deveria cobrir progresso e labels; só verifica o nome.
- O `metaService.test.js` do web deveria cobrir as chamadas HTTP; só cobre `sugerirReservaEmergencia`.
- ~~Não há testes de `editarMeta` (transições), `listarMetas`, `calcularResumo`, `excluirMeta`, do controller/rotas/schemas nem de isolamento entre usuários; a notificação `META_ATINGIDA` nunca é verificada.~~ ✅ Corrigido em PULSO-TASK-227 (transições, listagem, exclusão e isolamento) e PULSO-TASK-226 (rotas); a notificação já era verificada em "conclui meta quando aporte atinge valor alvo". Seguem sem teste: `calcularResumo` e o controller de metas fora da paginação.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA — ✅ corrigido: `metaBalanceUtils.test.js` cobre progresso (teto 100%), sugestão mensal (RN-067), tipo inferido e vencimento (RN-068); `metaService.test.js` cobre pausar/retomar/concluir, bloqueios (CANCELADA, valor alvo abaixo do acumulado), recálculo do tipo, listagem paginada, exclusão e `404` para meta de outro usuário.
