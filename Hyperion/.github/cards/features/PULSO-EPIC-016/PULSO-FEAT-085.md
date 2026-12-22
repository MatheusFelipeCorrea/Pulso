---
card_id: "PULSO-FEAT-085"
title: "Correções — Segurança — integrações externas e dados"
status: "Backlog"
type: "Feature"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-016"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Cibersegurança"
  - "Backend"
---

# [FEATURE] Correções — Segurança — integrações externas e dados

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-016. Falhas de segurança em integrações (Google Agenda, Gemini, busca de imagens) e controle de acesso a dados.

## 📝 Descrição

Corrigir os achados abaixo, registrados no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## ✅ Critérios de Aceite

- Todas as tasks concluídas, cada uma com teste automatizado
- Specs relacionadas atualizadas

## 🔗 Sub-issues

- PULSO-TASK-171
- PULSO-TASK-172
- PULSO-TASK-173
- PULSO-TASK-174
- PULSO-TASK-175
- PULSO-TASK-176

## 📋 Resumo

### ⏳ Pendente
- PULSO-TASK-171 — SEC-01: Corrigir CSRF na vinculação do Google Agenda
- PULSO-TASK-172 — SEC-10: Apagar os tokens do Google ao desconectar a agenda
- PULSO-TASK-173 — SEC-02: Corrigir IDOR no vínculo de meta da compra
- PULSO-TASK-174 — SEC-03: Bloquear SSRF na busca de imagem do item de compra
- PULSO-TASK-175 — SEC-09: Enviar a chave do Gemini por header
- PULSO-TASK-176 — SEC-13: Restringir links das observações de viagem a http(s)
