# Tasks — Calendário financeiro — visão mês e dia

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-067 | Backend — calendarService e rotas calendário | `obterVisaoMes` (resumo via `groupBy`, variações vs mês anterior, marcadores por dia, próximos vencimentos, recebimentos fixos) e `obterDetalheDia`; rotas `/mes` e `/dia` com validação Zod e importação Google no carregamento do mês; rotas Google no mesmo router. | API | `Codigo/Pulso/api/src/services/calendarService.js`, `Codigo/Pulso/api/src/controllers/calendarController.js`, `Codigo/Pulso/api/src/routes/calendarRoutes.js`, `Codigo/Pulso/api/src/utils/monthUtils.js`, `Codigo/Pulso/api/src/utils/fixedIncomeUtils.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 1b | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/schemas/reminderSchemas.test.js`, `Codigo/Pulso/web/tests/unit/pages/calendarPage.test.jsx`, `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/fixedIncomeUtils.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` | ✅ coberto |
| Scenario 5b | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/utils/dateTimezone.test.js` | ✅ coberto |
| Scenario 5c | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` | ⚠️ parcial (validação Zod da rota sem teste) |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ⚠️ parcial |

## Divergências entre card e código
- ~~RN-100 diz que o calendário mostra **somente** transações registradas + lembretes **futuros**. O código marca todos os lembretes do mês (vencidos e pagos inclusive), e `proximosVencimentos` (`listarProximos`) não filtra por data: inclui não pagos já vencidos, que a UI mostra como "atrasado Xd".~~ ✅ Corrigido em PULSO-TASK-192 (padrão só futuros; vencidos e pagos via `incluirHistorico=true` / toggle na UI).
- O card atribui ao frontend o disparo de `importarAlteracoesDoGoogle` ao carregar o mês. Na prática isso é feito no backend (`calendarController.obterMes`), em toda requisição de mês de usuário conectado.
- O `resumo` exclui o ajuste de saldo de importação (`whereExcluiAjusteSaldoImportacao`), mas os marcadores do mês e os totais do dia não aplicam esse filtro: o dia do ajuste pode exibir receita/despesa que não entra no resumo.
- ~~As chaves de dia das transações usam `getDate()` no fuso do servidor, enquanto as dos lembretes usam `formatDateOnly` (fuso do app); em servidor UTC, transações perto da meia-noite podem cair no dia vizinho.~~ ✅ Corrigido em PULSO-TASK-193 (também o intervalo dos marcadores, o mês padrão e o detalhe do dia, que em servidor UTC buscava o dia anterior).
- ~~O `resumo` do mês (e a variação) continua usando `intervaloDoMes` de `monthUtils`, no fuso do servidor, como o dashboard; mudar `monthUtils` afeta outros módulos e ficou fora do escopo da PULSO-TASK-193.~~ ✅ Corrigido em PULSO-TASK-235 (`intervaloDoMesNoFuso`).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-192 (PRD-10) — Mostrar só lembretes futuros no calendário (RN-100) — ✅ corrigido: por padrão marcadores do mês, detalhe do dia e `proximosVencimentos` só trazem lembretes não pagos com vencimento ≥ hoje no fuso do app; `incluirHistorico=true` (aceito como string ou boolean, também nos schemas Zod) devolve vencidos e pagos, e a tela ganhou o toggle "Mostrar vencidos e pagos"; RN-100 atualizada.
- PULSO-TASK-193 (BUG-21) — Usar o fuso do app em datas de lembretes, calendário e metas — ✅ corrigido: marcadores do mês usam `formatDateOnly` e o intervalo do mês no fuso do app; sem `?mes=` o mês padrão vem de `todayInTimezone()`; o detalhe do dia calcula os limites a partir da string `YYYY-MM-DD`.
- PULSO-TASK-235 (BUG-21) — Concluir o BUG-21: usar o fuso do app no resumo do calendário, no Dashboard e nos orçamentos — ✅ corrigido: o `resumo` do mês e o do mês anterior usam `monthUtils.intervaloDoMesNoFuso` (mês civil em America/Sao_Paulo) e o mês padrão vem de `mesAtualString()`, agora no fuso do app.
