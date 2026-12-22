# Tasks — Calendário financeiro — visão mês e dia

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-067 | Backend — calendarService e rotas calendário | `obterVisaoMes` (resumo via `groupBy`, variações vs mês anterior, marcadores por dia, próximos vencimentos, recebimentos fixos) e `obterDetalheDia`; rotas `/mes` e `/dia` com validação Zod e importação Google no carregamento do mês; rotas Google no mesmo router. | API | `Codigo/Pulso/api/src/services/calendarService.js`, `Codigo/Pulso/api/src/controllers/calendarController.js`, `Codigo/Pulso/api/src/routes/calendarRoutes.js`, `Codigo/Pulso/api/src/utils/monthUtils.js`, `Codigo/Pulso/api/src/utils/fixedIncomeUtils.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/fixedIncomeUtils.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` | ⚠️ parcial (validação Zod da rota sem teste) |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ⚠️ parcial |

## Divergências entre card e código
- RN-100 diz que o calendário mostra **somente** transações registradas + lembretes **futuros**. O código marca todos os lembretes do mês (vencidos e pagos inclusive), e `proximosVencimentos` (`listarProximos`) não filtra por data: inclui não pagos já vencidos, que a UI mostra como "atrasado Xd".
- O card atribui ao frontend o disparo de `importarAlteracoesDoGoogle` ao carregar o mês. Na prática isso é feito no backend (`calendarController.obterMes`), em toda requisição de mês de usuário conectado.
- O `resumo` exclui o ajuste de saldo de importação (`whereExcluiAjusteSaldoImportacao`), mas os marcadores do mês e os totais do dia não aplicam esse filtro: o dia do ajuste pode exibir receita/despesa que não entra no resumo.
- As chaves de dia das transações usam `getDate()` no fuso do servidor, enquanto as dos lembretes usam `formatDateOnly` (fuso do app); em servidor UTC, transações perto da meia-noite podem cair no dia vizinho.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-192 (PRD-10) — Mostrar só lembretes futuros no calendário (RN-100)
- PULSO-TASK-193 (BUG-21) — Usar o fuso do app em datas de lembretes, calendário e metas
