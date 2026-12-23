# Tasks — Frontend — grupos lista e detalhe

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-089 | Frontend — GroupsPage e modais lista | Página `/groups` com lista, estado vazio, banner de entrada e modais de criar, entrar (preview com debounce), convidar (link, QR, WhatsApp, Instagram), excluir e sair; redirect `/groups/join/:codigo`; client HTTP de grupos. | Web | `Codigo/Pulso/web/src/pages/GroupsPage.jsx`, `Codigo/Pulso/web/src/pages/GroupJoinRedirect.jsx`, `Codigo/Pulso/web/src/components/features/groups/JoinGroupModal.jsx`, `Codigo/Pulso/web/src/components/features/groups/InviteGroupModal.jsx`, `Codigo/Pulso/web/src/components/features/groups/CreateGroupModal.jsx`, `Codigo/Pulso/web/src/services/grupoService.js`, `Codigo/Pulso/web/src/App.jsx` |
| PULSO-TASK-090 | Frontend — GroupDetailPage e cards | Painel do grupo com header, cards de membros, viagem (toggle RF-095, saldos, chips de passagem), metas e chat; modais de edição, membros, metas, aporte, viagem, pretensão e foto; polling de 30 s (detalhe) e 3 s (chat). | Web | `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx`, `Codigo/Pulso/web/src/components/features/groups/detail/GroupDetailHeader.jsx`, `Codigo/Pulso/web/src/components/features/groups/detail/GroupDetailTripCard.jsx`, `Codigo/Pulso/web/src/components/features/groups/detail/GroupDetailGoalCard.jsx`, `Codigo/Pulso/web/src/components/features/groups/detail/GroupDetailChatCard.jsx`, `Codigo/Pulso/web/src/utils/groupDetailUtils.js` |
| PULSO-TASK-091 | Frontend — groups.css e utilitários | Estilos responsivos do módulo e helpers de convite (formatação, link, código completo), formatação de nomes, imagem de exibição, miniatura e ícones sociais. | Web | `Codigo/Pulso/web/src/styles/groups.css`, `Codigo/Pulso/web/src/utils/groupInvite.js`, `Codigo/Pulso/web/src/utils/groupFormat.js`, `Codigo/Pulso/web/src/utils/groupImage.js`, `Codigo/Pulso/web/src/components/features/groups/GroupThumbnail.jsx`, `Codigo/Pulso/web/src/components/features/groups/GroupSocialIcons.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/e2e/groups.spec.js` | ⚠️ parcial |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` | ⚠️ parcial |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` | ✅ coberto (utilitários; redirect sem teste) |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js`, `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` | ⚠️ parcial (cálculo e client; rollback otimista sem teste) |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/web/e2e/groups.spec.js`, `Codigo/Pulso/web/tests/unit/components/groupDetailAdminControls.test.jsx` | ⚠️ parcial |
| Scenario 8 | `Codigo/Pulso/web/e2e/groups.spec.js` | ✅ coberto |
| Scenario 9 | `Codigo/Pulso/web/tests/unit/components/groupTripEdit.test.jsx` | ✅ coberto (componentes; chamadas da página sem teste) |
| Scenario 10 | `Codigo/Pulso/web/tests/unit/components/groupTripCurrency.test.jsx` | ✅ coberto (card; a chamada de cotação da página sem teste) |

## Divergências entre card e código
- ~~Não há UI para editar nem desvincular a viagem do grupo: `editarViagemGrupo` e `desvincularViagemGrupo` existem em `Codigo/Pulso/web/src/services/grupoService.js`, mas nenhum componente os chama.~~ ✅ Corrigido em PULSO-TASK-182.
- ~~O toggle RF-095 e o botão de vincular viagem aparecem para qualquer membro (coerente com a API, divergente da RN-114).~~ ✅ Corrigido em PULSO-TASK-178.
- "Gerar novo código" só existe no modal de convite do detalhe; na lista, o `InviteGroupModal` é aberto sem `isAdmin`/`onRegenerateCode`.
- ~~Existem arquivos legados não roteados (`Codigo/Pulso/web/src/pages/Groups.jsx`, `Codigo/Pulso/web/src/pages/GroupDetail.jsx` e as subpastas `GroupCard/`, `GroupList/`, `GroupDetail/` etc. em `components/features/groups/`). O `App.jsx` usa `GroupsPage` e `GroupDetailPage`.~~ ✅ Corrigido em PULSO-TASK-229 (arquivos de 0 bytes removidos).
- `GroupDetailFooter.jsx` existe, mas não é usado: excluir e sair ficam no header.
- Desde o PULSO-EPIC-014, os pollings de 30 s e 3 s só rodam quando o Socket.IO está desconectado.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-178 (SEC-11) — Restringir ao admin a gestão de viagem, divisão e metas do grupo (RN-114) — ✅ corrigido: `GroupDetailTripCard` e `GroupDetailGoalCard` recebem `isAdmin`; membro comum não vê vincular viagem nem criar meta e o seletor de divisão fica desabilitado.
- PULSO-TASK-182 (PRD-13a) — Criar a UI para editar e desvincular a viagem do grupo — ✅ corrigido: botão "Editar viagem" (só admin) no card abre o `TripFormModal` em modo de edição do grupo; "Desvincular" pede confirmação (`UnlinkGroupTripModal`) avisando que as pretensões serão apagadas.
- PULSO-TASK-229 (TST-04) — Remover arquivos vazios legados do web — ✅ corrigido: removidos `pages/Groups.jsx`, `pages/GroupDetail.jsx` e as subpastas vazias de `components/features/groups/` (nada os importava; build verde); `tests/unit/legacyEmptyFiles.test.js` impede que voltem.
- PULSO-TASK-234 (PRD-11) — Digitar as pretensões da viagem do grupo na moeda local — ✅ corrigido: o `TripExpenseFormModal` do detalhe do grupo recebe `valueCurrency` (moeda da viagem) e a cotação (falha vira `null`, sem quebrar a tela); o `GroupDetailTripCard` mostra pretensões e "TOTAL DO GRUPO" na moeda local com "≈ R$" (via `formatExpenseValues`/`formatGroupTripTotal`), e os saldos do RF-095 seguem em R$, exibidos como "—" quando a cotação está indisponível.
