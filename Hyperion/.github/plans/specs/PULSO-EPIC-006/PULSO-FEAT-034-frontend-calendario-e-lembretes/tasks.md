# Tasks — Frontend — calendário e lembretes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-069 | Frontend — CalendarPage e grade mensal | Página `/calendar` com estado de período/dia, fetch com cancelamento, deep link `?mes`/`?data`, tratamento de `?google=connected`; navegação mensal, grade com marcadores, painel do dia, insight do mês e próximos vencimentos; service HTTP do calendário. | Web | `Codigo/Pulso/web/src/pages/CalendarPage.jsx`, `Codigo/Pulso/web/src/components/features/calendar/CalendarMonthNav.jsx`, `Codigo/Pulso/web/src/components/features/calendar/CalendarMonthGrid.jsx`, `Codigo/Pulso/web/src/components/features/calendar/CalendarDayPanel.jsx`, `Codigo/Pulso/web/src/components/features/calendar/CalendarInsightCard.jsx`, `Codigo/Pulso/web/src/components/features/calendar/UpcomingReminders.jsx`, `Codigo/Pulso/web/src/services/calendarService.js`, `Codigo/Pulso/web/src/App.jsx` |
| PULSO-TASK-070 | Frontend — ReminderFormModal e Google Agenda | Modal de criar/editar com categorias agrupadas, antecedência, hora, recorrência mensal e toggle de sync; card do lembrete no dia; banner Google (status/email, conectar, desconectar, sincronizar anteriores); modal de resync por escopo; service HTTP de lembretes. | Web | `Codigo/Pulso/web/src/components/features/calendar/ReminderFormModal.jsx`, `Codigo/Pulso/web/src/components/features/calendar/ReminderDayCard.jsx`, `Codigo/Pulso/web/src/components/features/calendar/GoogleCalendarBanner.jsx`, `Codigo/Pulso/web/src/components/features/calendar/GoogleResyncModal.jsx`, `Codigo/Pulso/web/src/services/reminderService.js` |
| PULSO-TASK-071 | Frontend — calendar.css e reminderUtils | Folha de estilos do calendário (página, grade, painel, banner, modais, mobile) importada globalmente em `main.jsx`; `reminderHasPayment` e rótulos "Marcar pago/feito"; catálogo de 52 categorias com ícone/cor e opções agrupadas para o `Select`. | Web | `Codigo/Pulso/web/src/styles/calendar.css`, `Codigo/Pulso/web/src/main.jsx`, `Codigo/Pulso/web/src/utils/reminderUtils.js`, `Codigo/Pulso/web/src/utils/reminderCategories.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/services/calendarService.test.js`, `Codigo/Pulso/web/tests/unit/utils/notificationRoutes.test.js` | ⚠️ parcial (página/componentes sem teste) |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/services/reminderService.test.js` | ⚠️ parcial (modal sem teste) |
| Scenario 2b | `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` | ✅ coberto (regra do toast; página sem teste) |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js`, `Codigo/Pulso/web/tests/unit/services/reminderService.test.js` | ⚠️ parcial (fluxo na página sem teste) |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` | ⚠️ parcial |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` | ⚠️ parcial |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~O toast de criação usa `payload.sincronizarGoogle` e não a resposta da API: se o sync falhar (a API devolve `201` com `sincronizado: false`, RN-097), o usuário vê "Lembrete criado e sincronizado com o Google Agenda!".~~ ✅ Corrigido em PULSO-TASK-191.
- O card pede "Marcar pago / excluir com confirmação"; só excluir usa `ConfirmModal`. Marcar pago é imediato e não tem desfazer na UI.
- Na edição, o toggle de sync inicia com `lembrete.sincronizado`. Um lembrete com `googleEventId` mas `sincronizado: false` (ex.: após edição com falha) é salvo com `sincronizarGoogle: false`, e o evento Google é removido.
- O fluxo OAuth só trata `?google=connected`; falhas no callback não voltam para a tela (a API responde JSON direto, ver PULSO-FEAT-031).
- Não há UI para `repetirCadaDias` nem para o escopo `futuros_nao_pagos` da API.
- ~~Os arquivos legados vazios `Codigo/Pulso/web/src/pages/Reminders.jsx`, `Codigo/Pulso/web/src/hooks/useReminders.js`, `Codigo/Pulso/web/src/store/slices/reminderSlice.js`, `Codigo/Pulso/web/src/schemas/reminderSchemas.js` e `Codigo/Pulso/web/src/components/features/reminders/**` (0 bytes) continuam no repositório, mas não são usados.~~ ✅ Corrigido em PULSO-TASK-229.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-191 (BUG-11) — Mostrar o resultado real da sincronização no toast — ✅ corrigido: `CalendarPage` usa o `sincronizado` devolvido pela API (via `getReminderSaveFeedback`) e mostra aviso quando o sync falhou, na criação e na edição.
- PULSO-TASK-229 (TST-04) — Remover arquivos vazios legados do web — ✅ corrigido: os arquivos de 0 bytes de lembretes (página, hook, slice, schema e `components/features/reminders/**`) foram removidos sem afetar o build; guarda em `tests/unit/legacyEmptyFiles.test.js`.
