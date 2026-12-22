---
card_id: "PULSO-TASK-207"
title: "Dar a opção de não registrar a despesa no "Comprei!" (RN-092) e gravar em transação (PRD-14)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-093"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Dar a opção de não registrar a despesa no "Comprei!" (RN-092) e gravar em transação (PRD-14)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-093 · Achado **PRD-14** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O "Comprei!" sempre cria a despesa, e criação da despesa, atualização do item e conclusão da meta são escritas separadas.

## ✅ Critérios de Aceite

- Usuário escolhe se registra a despesa
- Operações em transação
- Testes cobrem os dois caminhos

## 📎 Specs relacionadas

- PULSO-FEAT-054: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-054-vincular-meta-e-marcar-comprado/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-207

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
