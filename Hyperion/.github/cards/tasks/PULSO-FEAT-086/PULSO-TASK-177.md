---
card_id: "PULSO-TASK-177"
title: "Remover da sala do socket quem sai ou é removido do grupo (SEC-04)"
status: "Backlog"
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

# [TASK] Remover da sala do socket quem sai ou é removido do grupo (SEC-04)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **SEC-04** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Quem sai ou é removido continua na sala `group:{id}` e recebe `chat:message`/`group:updated` até desconectar.

## ✅ Critérios de Aceite

- `sairDoGrupo` e `removerMembroGrupo` retiram os sockets do usuário da sala
- Teste de integração do socket cobre a remoção

## 📎 Specs relacionadas

- PULSO-FEAT-080: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-080-servidor-socket-io-com-autenticacao-e-salas/`
- PULSO-FEAT-082: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-082-chat-de-grupo-em-tempo-real/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-177

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
