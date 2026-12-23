# Tasks — Frontend — página de metas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-044 | Frontend — GoalsPage, tabs, filtros e sidebar | Página `/goals` com abas e contadores, busca por nome, paginação, carga paralela de lista + resumo com `AbortController`, sidebar com totais, sugestão de economia, donut de categorias e atividade recente; service HTTP lendo headers de paginação. | Web | `Codigo/Pulso/web/src/pages/GoalsPage.jsx`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalTabs.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalList.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalSidebar.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalCategoriesDonut.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalRecentActivity.jsx`, `Codigo/Pulso/web/src/services/metaService.js`, `Codigo/Pulso/web/src/utils/goalFilters.js` |
| PULSO-TASK-045 | Frontend — GoalFormModal e reserva de emergência | Modal criar/editar com validação client, tipo inferido pelo prazo, prévia mensal e botão "Criar Reserva de Emergência" (só na criação). | Web | `Codigo/Pulso/web/src/components/features/goals/GoalFormModal.jsx`, `Codigo/Pulso/web/src/utils/goalBalanceUtils.js` |
| PULSO-TASK-046 | Frontend — aportes, exclusão e GoalAportesSection | Modal de aporte com prévia, limite pelo valor restante e data máxima hoje; confirmação de exclusão; histórico de aportes no modal de edição com remoção individual e `deletingAporteId`. | Web | `Codigo/Pulso/web/src/components/features/goals/GoalContributionModal.jsx`, `Codigo/Pulso/web/src/components/features/goals/DeleteGoalModal.jsx`, `Codigo/Pulso/web/src/components/features/goals/GoalAportesSection.jsx`, `Codigo/Pulso/web/src/utils/confirmDeleteMessages.js` |
| PULSO-TASK-047 | Frontend — GoalCard, goalStatusUtils e goals.css | Card com progresso, badges, label de prazo/vencimento, insight e ações por status; ícones por nome; CSS com sidebar abaixo da lista em ≤ 1100px e ajustes para 768px e 480px. | Web | `Codigo/Pulso/web/src/components/features/goals/GoalCard.jsx`, `Codigo/Pulso/web/src/components/features/goals/goalIcons.jsx`, `Codigo/Pulso/web/src/utils/goalIconRules.js`, `Codigo/Pulso/web/src/utils/goalStatusUtils.js`, `Codigo/Pulso/web/src/styles/goals.css` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 2b | `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx` | ⚠️ parcial |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/services/metaService.test.js` | ⚠️ parcial |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` | ⚠️ parcial |
| Scenario 4b | `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/components/goalCard.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/goalIconRules.test.js` | ⚠️ parcial |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~**Requisito não atendido (correção pós-conclusão):** o `GoalCard` de meta CONCLUIDA mostra só o selo, sem botão de editar. O modal com o histórico e o aviso "a meta será reaberta automaticamente" não é alcançável para metas concluídas, que é justamente o caso descrito na task.~~ ✅ Corrigido em PULSO-TASK-201.
- ~~**Edição bloqueada:** o formulário sempre envia `prazo`; para uma meta vencida, salvar qualquer alteração retorna `400` "Prazo da meta deve ser uma data futura" até o usuário mudar o prazo. Em meta concluída, "Salvar alterações" retornaria `400` "Meta concluída não pode ser alterada".~~ ✅ Corrigido em PULSO-TASK-201 (prazo só vai se mudar; meta concluída abre sem "Salvar").
- ~~O filtro de intervalo de prazo está só no estado (`goalFilters.js`) e no service; a página não tem campo de prazo.~~ ✅ Corrigido em PULSO-TASK-201.
- Pausar/retomar ficam no card, não no rodapé do modal (TASK-045).
- RN-064 pede botão de aporte desabilitado; o código oculta o botão.
- "Concluída em {data}" usa `meta.prazo`, não `concluidaEm`.
- A descrição aceita 200 caracteres no web e 500 na API.
- ~~O toast "Aporte removido. Meta reaberta." aparece sempre que o status final é ATIVA, mesmo se a meta já estava ativa.~~ ✅ Corrigido em PULSO-TASK-201.
- Não há o texto literal "Meta vencida" (RN-068); o alerta é o label "Venceu em …" mais o insight "Prazo vencido. …".
- ~~Arquivos legados não referenciados continuam no repositório (`pages/Goals.jsx`, `services/goalService.js`, `store/slices/goalSlice.js`, `components/features/goals/GoalForm/`, `components/features/goals/ContributionForm/`).~~ ✅ Corrigido em PULSO-TASK-229.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-201 (PRD-12) — Ajustar a tela de metas (concluída, vencida, filtro de prazo, RF-029) — ✅ corrigido: card de meta concluída ganhou "Ver aportes" (modal bloqueado, só correção de aportes com reabertura); edição envia `prazo` só se mudou; campo de prazo na barra de filtros; sugestão semanal no insight e na prévia (Scenarios 2b, 4, 4b, 5 e 7).
- PULSO-TASK-229 (TST-04) — Remover arquivos vazios legados do web — ✅ corrigido: removidos `pages/Goals.jsx`, `hooks/useGoals.js`, `services/goalService.js`, `store/slices/goalSlice.js`, `schemas/goalSchemas.js` e as subpastas vazias de `components/features/goals/` (0 bytes, sem import); guarda em `tests/unit/legacyEmptyFiles.test.js`.
