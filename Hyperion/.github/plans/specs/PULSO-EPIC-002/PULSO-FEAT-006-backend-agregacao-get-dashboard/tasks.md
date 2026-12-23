# Tasks — Backend — agregação GET /dashboard

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-013 | Backend — dashboardService.obterDashboard | `obterDashboard` agrega 8 consultas em `Promise.all` (resumo do mês e do anterior, série diária, gastos por categoria, 25 últimas transações, saldos, 4 metas ATIVAS, status do orçamento) e calcula variação, recursos, alertas ≥80% e saúde financeira. | API | `Codigo/Pulso/api/src/services/dashboardService.js`, `Codigo/Pulso/api/src/utils/resourceBalanceUtils.js`, `Codigo/Pulso/api/src/utils/monthUtils.js` |
| PULSO-TASK-014 | Backend — controller, routes e mount /dashboard | `GET /api/dashboard` com `authMiddleware` → `obterDashboard(req.user.id, req.query)` → `200`; montado em `routes/index.js`. | API | `Codigo/Pulso/api/src/controllers/dashboardController.js`, `Codigo/Pulso/api/src/routes/dashboardRoutes.js`, `Codigo/Pulso/api/src/routes/index.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto (controller sem teste próprio) |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js`, `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js`, `Codigo/Pulso/api/tests/integration/authIsolation.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js`, `Codigo/Pulso/api/tests/unit/utils/resourceBalanceUtils.test.js`, `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js`, `Codigo/Pulso/api/tests/unit/repositories/transactionRepository.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~Card: "todos os blocos refletem março/2026". `saldoTotal` e `recursos` somam **todas** as transações do usuário (saldo acumulado até hoje), não o saldo do mês consultado; RF-007 fala em "saldo do mês corrente".~~ ✅ corrigido em PULSO-TASK-219 (acumulado movido para `saldoAcumulado`/`recursosAcumulados`).
- ~~`saldoTotal` usa o saldo VT derivado de transações, enquanto `recursos` substitui o VT pelo saldo de `transportService`: a soma dos cards pode não bater com o saldo total.~~ ✅ corrigido em PULSO-TASK-219 (`saldoTotal` = soma de `recursos`, VT do mês).
- `diasUteisRestantesNoMes` parte do dia de hoje mesmo para meses passados/futuros, então a sugestão diária de VR em mês histórico é imprecisa. (Desde a PULSO-TASK-235 o "hoje" vem do fuso do app; o comportamento para meses não correntes não mudou.)
- ~~Mês padrão, limites do mês, chave de dia da série e "hoje" da sugestão de VR usavam o relógio do servidor (UTC no Render).~~ ✅ Corrigido em PULSO-TASK-235.
- ~~`dashboardService.js` está excluído da cobertura (`jest.config.js`) e não há teste dedicado (pendência já reconhecida no épico).~~ ✅ Corrigido em PULSO-TASK-227.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-219 (PRD-08) — Mostrar no Dashboard o saldo do mês consultado (RF-007) — ✅ corrigido: `saldoTotal` e `recursos` passam a ser receitas − despesas do mês consultado (VT incluso, soma bate com o total); o acumulado segue em `saldoAcumulado`/`recursosAcumulados` e o card do web virou "Saldo do mês".
- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA — ✅ corrigido: `dashboardService.test.js` cobre `obterDashboard` (contrato, mês histórico, mês inválido, série, categorias, ajuste de importação, VT, alertas e isolamento) e o arquivo voltou à cobertura do `jest.config.js`.
- PULSO-TASK-235 (BUG-21) — Concluir o BUG-21: usar o fuso do app no resumo do calendário, no Dashboard e nos orçamentos — ✅ corrigido: sem `?mes=` o mês corrente vem de America/Sao_Paulo (`mesAtualString`); série e gastos por categoria usam `intervaloDoMesNoFuso`; o filtro `periodo` de transações (resumo e últimas transações) usa o mês civil em SP; a série agrupa por `formatDateOnly`; o VT consulta o mês corrente em SP e `diasUteisRestantesNoMes` conta a partir de hoje em SP.
