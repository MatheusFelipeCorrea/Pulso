# Tasks — Cálculos, progresso e reserva de emergência

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-038 | Backend — metaBalanceUtils e metaMapper | Funções puras `roundMoney`, `diffMesesAte` (mínimo 1), `inferirTipoMeta`, `calcProgressoMeta`, `calcValorMensalSugerido`, `calcSugestaoReservaEmergencia`, `metaEstaVencida`, `podeReceberAporte`; `mapMeta`/`mapAporte` com valores em string de 2 casas. Utilitários espelhados no web. | API / Web | `Codigo/Pulso/api/src/utils/metaBalanceUtils.js`, `Codigo/Pulso/api/src/utils/metaMapper.js`, `Codigo/Pulso/web/src/utils/goalBalanceUtils.js` |
| PULSO-TASK-041 | Backend — sugestão reserva de emergência (RF-142) | `sugerirReservaEmergencia` agrega despesas dos 3 meses completos anteriores via `calcularAgregados`, divide por 3 e multiplica por `meses` (padrão 6, máx. 60 via Zod); rota autenticada. | API | `Codigo/Pulso/api/src/services/metaService.js`, `Codigo/Pulso/api/src/routes/metaRoutes.js`, `Codigo/Pulso/api/src/schemas/metaSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js`, `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` | ✅ coberto |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` | ⚠️ parcial (semanal coberto) |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js`, `Codigo/Pulso/api/tests/unit/services/metaService.test.js` | ⚠️ parcial |

## Divergências entre card e código
- ~~RF-029 pede sugestão "por mês/semana"; só existe o valor mensal.~~ ✅ Corrigido em PULSO-TASK-201 (equivalente semanal calculado no web a partir do mensal).
- A média de gasto sempre divide por 3, mesmo que o usuário tenha menos de 3 meses de histórico, o que subestima a sugestão para contas novas.
- ~~A janela da sugestão usa `new Date()` (fuso do servidor), enquanto o restante do módulo usa `todayInTimezone()`; na virada do mês o período analisado pode deslocar um mês.~~ ✅ Corrigido em PULSO-TASK-193.
- `diffMesesAte` retorna no mínimo 1: metas vencidas exibem `mesesRestantes: 1` e `valorMensalSugerido` igual ao valor restante inteiro.
- O web (`goalBalanceUtils.js`) recalcula meses com `date-fns` no fuso do navegador; a prévia pode diferir em 1 mês do valor da API perto da virada de dia.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-193 (BUG-21) — Usar o fuso do app em datas de lembretes, calendário e metas — ✅ corrigido (parte de metas): `sugerirReservaEmergencia` calcula o mês corrente com `todayInTimezone()` e os limites da janela com `monthRangeInTimezone` (fuso do app).
- PULSO-TASK-201 (PRD-12) — Ajustar a tela de metas (concluída, vencida, filtro de prazo, RF-029) — ✅ corrigido: sugestão semanal (RF-029) exibida no insight do card e na prévia do formulário (Scenario 6).
