# Tasks — Saldo consolidado e contadores

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-135 | Backend — resumo consolidado e contadores | `calcularResumo` busca ativas com pagamentos, sincroniza a quitação e soma o saldo restante por direção (`montarResumo`); `contarPorAba` conta abas pela quitação efetiva; rota `GET /api/dividas/resumo`. | API | `Codigo/Pulso/api/src/services/debtService.js`, `Codigo/Pulso/api/src/repositories/debtRepository.js`, `Codigo/Pulso/api/src/controllers/debtController.js`, `Codigo/Pulso/api/src/routes/debtRoutes.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js`, `Codigo/Pulso/web/tests/unit/components/debtSummaryCards.test.jsx` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/debtService.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~RN-080 define o saldo consolidado como "total que me devem − total que eu devo". A API devolve os dois totais separados e a tela (`DebtSummaryCards`) mostra dois cards; o saldo líquido não é calculado nem exibido.~~ ✅ Corrigido em PULSO-TASK-212.
- `GET /resumo` e `contarPorAba` carregam todas as dívidas do usuário em memória (sem agregação no banco); funciona, mas não escala para volumes grandes.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-212 (PRD-03) — Calcular e exibir o saldo líquido das dívidas (RN-080) — ✅ corrigido: `GET /api/dividas/resumo` devolve `saldoLiquido` (me devem − eu devo, string com 2 casas) e a tela mostra o card "Saldo líquido".
