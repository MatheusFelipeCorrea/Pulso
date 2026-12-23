# Tasks — Frontend — página e componentes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-113 | Frontend — PurchasePlanningPage e client | Página que carrega o painel e orquestra criar/editar/excluir/comprar/vincular/histórico, client HTTP do módulo e registro da rota, sidebar e título. | Web | `Codigo/Pulso/web/src/pages/PurchasePlanningPage.jsx`, `Codigo/Pulso/web/src/services/purchasePlanningService.js`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/config/appRoutes.js`, `Codigo/Pulso/web/src/config/sidebarNavigation.js` |
| PULSO-TASK-114 | Frontend — cards, sidebar e alertas | Card do item com simulações e meta, gauge de comprometimento, alerta global, sidebar com resumo/dicas, donut por categoria, tabela de comprados e utils de nível/alerta. | Web | `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseItemCard.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseInstallmentGauge.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchasePlanningAlert.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchasePlanningSidebar.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseCategoryDonut.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseRecentTable.jsx`, `Codigo/Pulso/web/src/utils/purchasePlanningUtils.js` |
| PULSO-TASK-115 | Frontend — modais, imagem e CSS | Modal de criar/editar com parcelas, imagem e vínculo de meta; seletor de imagem (URL, busca, galeria); modal de vincular meta com toggle existente/nova; modal de histórico; CSS responsivo. | Web | `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseItemFormModal.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseItemImagePicker.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/LinkGoalModal.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/GoalLinkModeToggle.jsx`, `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseHistoryModal.jsx`, `Codigo/Pulso/web/src/styles/purchase-planning.css` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` | ⚠️ parcial (regra, sem render) |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js`, `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` | ✅ coberto (categoria + gauge) |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` | ✅ coberto (desvincular meta) |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` | ✅ coberto |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~**Regra de negócio:** o card e a RN-091 pedem alerta global com impacto > 30%; `shouldShowImpactAlert` exibe a partir de > 20% (faixa "atenção").~~ — Corrigido em PULSO-TASK-206 (`shouldShowImpactAlert` exige > 30% e a página usa `totalImpactoRenda`).
- ~~Não há controle na UI para desvincular meta: `handleDesvincular` existe na página, mas não é passado a nenhum componente (o client `desvincularMeta` fica sem uso).~~ — Corrigido em PULSO-TASK-208 (`PurchaseItemCard` recebe `onUnlinkGoal` e exibe botão "Desvincular meta").
- O "gauge de comprometimento" aparece só no formulário; os cards mostram linhas de simulação com ícone de nível.
- ~~O formulário não envia `categoria`: a categoria é sempre inferida pelo backend na criação e não pode ser alterada pela UI.~~ — Corrigido em PULSO-TASK-208 (`PurchaseItemFormModal` inclui `Select` de Categoria e envia `categoria` no payload).
- Os seletores de meta listam só metas com status ATIVA, embora o backend aceite PAUSADA.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-206 (PRD-02) — Corrigir o alerta de impacto da compra (RN-091) — ✅ corrigido: alerta global usa `totalImpactoRenda` e só é exibido quando o comprometimento total supera 30%.
- PULSO-TASK-208 (PRD-13b) — Criar a UI para desvincular meta e escolher a categoria do item — ✅ corrigido: botão "Desvincular meta" adicionado ao `PurchaseItemCard` conectado a `handleDesvincular` e seletor de `Categoria` adicionado ao `PurchaseItemFormModal`.
