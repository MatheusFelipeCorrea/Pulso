---
card_id: "PULSO-TASK-179"
title: "Padronizar a resposta para quem não é membro do grupo (SEC-12)"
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
  - "Cibersegurança"
---

# [TASK] Padronizar a resposta para quem não é membro do grupo (SEC-12)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **SEC-12** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Não membro recebe `404` no `GET`, mas `403` nas ações de admin, o que revela que o grupo existe.

## ✅ Critérios de Aceite

- Não membro recebe `404` em todas as rotas do grupo
- Teste cobre as rotas principais

## 📎 Specs relacionadas

- PULSO-FEAT-040: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-040-backend-api-core-de-grupos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-179

## 📋 Resumo

### ✅ Entregue
- `grupoService.js`: `buscarMembroAdmin` passa a responder 404 "Grupo não encontrado" para quem não é membro (antes 403 "Você não participa deste grupo"); o guarda equivalente em `sairDoGrupo` também. A linha antiga ficou comentada.
- Rotas afetadas: editar, excluir, imagem, renovar código, remover membro, alterar papel, editar/desvincular viagem. As demais já respondiam 404 via `buscarGrupoDoUsuario` (e vincular viagem, modo de divisão e metas via `buscarGrupoComoAdmin`, da PULSO-TASK-178).
- Membro comum continua recebendo 403 nas ações de admin.
- Testes: `api/tests/unit/services/grupoService.test.js` › "não membro recebe 404 em todas as rotas (PULSO-TASK-179)" (12 ações) e "membro comum segue recebendo 403 nas ações de admin".
- Spec FEAT-040 atualizada (Scenario 8).
