---
card_id: "PULSO-TASK-178"
title: "Restringir ao admin a gestão de viagem, divisão e metas do grupo (RN-114) (SEC-11)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Restringir ao admin a gestão de viagem, divisão e metas do grupo (RN-114) (SEC-11)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **SEC-11** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Qualquer membro vincula viagem, troca o modo de divisão e cria metas.

## ✅ Critérios de Aceite

- Essas ações exigem admin na API (`403` para membro comum)
- Front esconde os controles para quem não é admin
- Testes cobrem a permissão

## 📎 Specs relacionadas

- PULSO-FEAT-041: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-041-viagem-compartilhada-e-divisao-rf-095/`
- PULSO-FEAT-042: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-042-metas-compartilhadas-e-aportes/`
- PULSO-FEAT-044: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-044-frontend-grupos-lista-e-detalhe/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-178

## 📋 Resumo

### ✅ Entregue
- API (`grupoService.js`): novo helper `buscarGrupoComoAdmin` (404 para não membro, 403 para membro comum) aplicado a `criarViagemGrupo` (`POST /viagem`), `atualizarModoDivisao` (`PATCH /modo-divisao`) e `criarMetasGrupo` (`POST /metas`). Editar/desvincular viagem já exigiam admin.
- Capacidades mantidas para membro comum: pretensões próprias, aportes em metas, chat, média de passagem e sair do grupo.
- Web: `GroupDetailTripCard` e `GroupDetailGoalCard` recebem `isAdmin` (passado por `GroupDetailPage`); membro comum não vê "Vincular viagem", "Nova meta" e "Criar meta do grupo", e o seletor de modo de divisão fica desabilitado (só leitura).
- Testes: `api/tests/unit/services/grupoService.test.js` (403 para membro comum em viagem, divisão e metas; admin vincula; membro segue aportando) e `web/tests/unit/components/groupDetailAdminControls.test.jsx`.
- Specs atualizadas: FEAT-041, FEAT-042 e FEAT-044.
