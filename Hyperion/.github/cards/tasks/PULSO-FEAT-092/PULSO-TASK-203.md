---
card_id: "PULSO-TASK-203"
title: "Corrigir alertas e edição de limites do orçamento (BUG-20)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-092"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Notificações"
---

# [TASK] Corrigir alertas e edição de limites do orçamento (BUG-20)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-092 · Achado **BUG-20** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Percentual arredondado faz 79,96% gerar alerta de 80%; os dois tipos de alerta usam a mesma mensagem; erro ao salvar no modal vira promise não tratada; o limite editado já inclui o rollover herdado.

## ✅ Critérios de Aceite

- Alerta usa o percentual sem arredondar
- Mensagens distintas para 80% e 100%
- Modal trata o erro
- Limite editado separa base e sobra herdada
- Testes cobrem a fronteira de 80%

## 📎 Specs relacionadas

- PULSO-FEAT-047: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-047-rollover-e-status-por-categoria/`
- PULSO-FEAT-048: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-048-alertas-80-100-e-jobs/`
- PULSO-FEAT-050: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-050-frontend-edicao-de-limites-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-203

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
