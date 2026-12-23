---
card_id: "PULSO-TASK-192"
title: "Mostrar só lembretes futuros no calendário (RN-100) (PRD-10)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Mostrar só lembretes futuros no calendário (RN-100) (PRD-10)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **PRD-10** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O calendário marca lembretes vencidos e pagos, e "próximos vencimentos" inclui vencidos.

## ✅ Critérios de Aceite

- Calendário segue a RN-100, ou a regra é revisada e documentada
- Testes cobrem o filtro

## 📎 Specs relacionadas

- PULSO-FEAT-032: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-032-calendario-financeiro-visao-mes-e-dia/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-192

## 📋 Resumo

### ✅ Entregue
- Decisão do dono: por padrão o calendário mostra **só lembretes futuros** (não pagos, vencimento ≥ hoje no fuso do app), com filtro para exibir também vencidos e pagos.
- API (`calendarService`): marcadores do mês, detalhe do dia e `proximosVencimentos` aplicam o filtro (`todayInTimezone`/`formatDateOnly`; `listarProximos` ganhou `aPartirDe` opcional, sem afetar a tela de lembretes). Parâmetro opcional `incluirHistorico=true` em `GET /calendario/mes` e `/calendario/dia`, aceito como string ou boolean (também declarado em `queryMesSchema`/`queryDataSchema` para não ser descartado quando o `validateMiddleware` passar a gravar a query validada).
- Web: `calendarService` envia `incluirHistorico` só quando ligado; `CalendarPage` ganhou o toggle "Mostrar vencidos e pagos" (desligado por padrão) que recarrega mês e dia.
- RN-100 atualizada em `RegrasDeNegocio.md` e no Scenario 1b da spec FEAT-032.
- Testes: `api/tests/unit/services/calendarService.test.js` (6 casos novos), `api/tests/unit/schemas/reminderSchemas.test.js`, `web/tests/unit/pages/calendarPage.test.jsx`, `web/tests/unit/services/calendarService.test.js`.
