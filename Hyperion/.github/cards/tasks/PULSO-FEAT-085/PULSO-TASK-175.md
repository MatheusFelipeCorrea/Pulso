---
card_id: "PULSO-TASK-175"
title: "Enviar a chave do Gemini por header (SEC-09)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-085"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
  - "Inteligência Artificial"
---

# [TASK] Enviar a chave do Gemini por header (SEC-09)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-09** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A chave do Gemini vai na URL (`?key=`) e pode aparecer em logs.

## ✅ Critérios de Aceite

- Chamada usa o header `x-goog-api-key`
- Nenhum log registra a chave

## 📎 Specs relacionadas

- PULSO-FEAT-010: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-010-importacao-de-extratos-via-dashboard/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-175

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
