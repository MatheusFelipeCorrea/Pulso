---
card_id: "PULSO-TASK-182"
title: "Criar a UI para editar e desvincular a viagem do grupo (PRD-13a)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "UX / UI"
---

# [TASK] Criar a UI para editar e desvincular a viagem do grupo (PRD-13a)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **PRD-13a** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`editarViagemGrupo` e `desvincularViagemGrupo` existem no client, mas nenhum componente os chama.

## ✅ Critérios de Aceite

- Admin edita e desvincula a viagem pelo detalhe do grupo
- Confirmação antes de desvincular (apaga pretensões)

## 📎 Specs relacionadas

- PULSO-FEAT-044: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-044-frontend-grupos-lista-e-detalhe/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-182

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
