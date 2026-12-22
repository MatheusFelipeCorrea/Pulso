---
card_id: "PULSO-TASK-220"
title: "Corrigir os botões de download do app (PRD-05)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-097"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Corrigir os botões de download do app (PRD-05)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-05** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

APK e IPA apontam para `public/downloads/`, que não existe; o link de IPA contraria a D-012.

## ✅ Critérios de Aceite

- Botão de APK só aparece quando houver arquivo publicado
- Link de IPA removido

## 📎 Specs relacionadas

- PULSO-FEAT-038: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-038-header-footer-mobile-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-220

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
