# Tasks — Página dashboard, saldos e recursos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-015 | Frontend — DashboardPage e routing | `DashboardPage` orquestra os widgets com estado `periodo`, fetch com `AbortController`, header com saudação e botão "Importar extrato"; rota `dashboard` sob `ProtectedRoute` + `MainLayout`, item no menu e destino pós-login. | Web | `Codigo/Pulso/web/src/pages/DashboardPage.jsx`, `Codigo/Pulso/web/src/services/dashboardService.js`, `Codigo/Pulso/web/src/config/defaultAuthenticatedRoute.js`, `Codigo/Pulso/web/src/config/sidebarNavigation.js`, `Codigo/Pulso/web/src/App.jsx` |
| PULSO-TASK-016 | Frontend — saldos e ResourceCard | `DashboardBalanceSection` com saldo total, `VariacaoBadge` (só `percentual`) e trilho de `ResourceCard` com navegação por overflow; `resourceConfig.js` define ícones, labels e cores; backend expõe `RECURSOS_DASHBOARD` e `calcularSaldosPorRecurso`. | Web / API | `Codigo/Pulso/web/src/components/features/dashboard/DashboardBalanceSection.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/ResourceCard/ResourceCard.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/ResourceCard/resourceConfig.js`, `Codigo/Pulso/web/src/styles/dashboard.css`, `Codigo/Pulso/api/src/utils/resourceBalanceUtils.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/design-system/utils/formatCurrency.test.js` | ⚠️ parcial (só formatação) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/web/e2e/groups.spec.js` | ⚠️ parcial |

## Divergências entre card e código
- Hint de VR: card pede "≈ R$ X/dia útil restante"; o código mostra "R$ X/dia".
- Card pede badge de variação "quando aplicável"; para `valor_novo` (mês anterior zerado) nenhum badge é exibido.
- Em caso de erro no carregamento, `data` fica `null` e os cards exibem R$ 0,00 (sem estado de erro dedicado), o que pode parecer saldo real zerado.
- `resourceBalanceUtils.js` (backend) não tem teste unitário.
