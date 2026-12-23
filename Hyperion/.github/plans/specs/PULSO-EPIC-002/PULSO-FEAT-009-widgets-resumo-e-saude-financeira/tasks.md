# Tasks — Widgets resumo e saúde financeira

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-018 | Frontend — transações, alertas e metas | `DashboardRecentTransactions` (lista com valor colorido por tipo), `DashboardBudgetAlerts` (banner com cards rolantes e dispensa por mês em `localStorage`) e `DashboardActiveGoals` (cards com `ProgressBar`), todos com links e estados vazios. | Web | `Codigo/Pulso/web/src/components/features/dashboard/DashboardRecentTransactions.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/DashboardBudgetAlerts.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/DashboardActiveGoals.jsx`, `Codigo/Pulso/web/src/utils/budgetUtils.js` |
| PULSO-TASK-019 | Saúde financeira — algoritmo e widget | `calcularSaudeFinanceira` (base 45, +25 fluxo, +10 despesas ≤70%, +15 sem estouro ou −5 por estouro, +10 metas ≥30%; labels e checklist) e `DashboardFinancialHealth` (gauge semicircular, badge, escala e checklist). | API / Web | `Codigo/Pulso/api/src/services/dashboardService.js`, `Codigo/Pulso/web/src/components/features/dashboard/DashboardFinancialHealth.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` | ⚠️ parcial |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `api/tests/unit/services/dashboardService.test.js` | ✅ |

## Divergências entre card e código
- Alertas: card pede link para `/budget?mes=`; os links vão para `/budget` sem o mês, então o orçamento abre no período padrão e não no mês consultado.
- ~~Inconsistência na regra de metas: o score só ganha bônus com progresso médio ≥ 30%, mas o checklist marca metas como ok com ≥ 20%.~~ ✅ Corrigido em PULSO-TASK-202
- A TASK-019 diz que a fórmula está "documentada na feature", mas a PULSO-FEAT-009 não detalha bônus/penalidades; a regra real só existe no código.
- ~~`calcularSaudeFinanceira` não é exportado nem testado (regra de negócio RF-014 sem cobertura).~~ ✅ Corrigido em PULSO-TASK-202 (exportado; regra de metas coberta — demais cenários do score seguem sem teste)
- Dispensa do banner por mês em `localStorage` foi entregue além do escopo do card.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-202 (PRD-15) — Alinhar o checklist de metas do health score ao score — ✅ corrigido: score e checklist usam o mesmo limite de 30% de progresso médio (`PROGRESSO_MINIMO_METAS`), e `calcularSaudeFinanceira` passou a ser exportado e testado.
