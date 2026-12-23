---
card_id: "PULSO-FEAT-084"
title: "Correções — Segurança — autenticação e sessão"
status: "Done"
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

# [FEATURE] Correções — Segurança — autenticação e sessão

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-016. Falhas de autenticação e sessão encontradas nas specs dos épicos de Autenticação e Mensageria.

## 📝 Descrição

Corrigir os achados abaixo, registrados no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## ✅ Critérios de Aceite

- Todas as tasks concluídas, cada uma com teste automatizado
- Specs relacionadas atualizadas

## 🔗 Sub-issues

- PULSO-TASK-167
- PULSO-TASK-168
- PULSO-TASK-169
- PULSO-TASK-170
- PULSO-TASK-232
- PULSO-TASK-233

## 📋 Resumo

### ⏳ Pendente
- PULSO-TASK-167 — SEC-06: Evitar enumeração de contas no login e na recuperação de senha
- PULSO-TASK-168 — SEC-07: Mascarar o email no GET /reset-password/:token
- PULSO-TASK-169 — SEC-08: Tornar de uso único o código de troca do login Google
- PULSO-TASK-170 — SEC-05: Validar o tipo do JWT e revalidar a sessão do socket
- PULSO-TASK-232 — Persistir no banco o uso único do state OAuth e do exchange code
- PULSO-TASK-233 — Avisar no front quando o login/conexão com o Google falha
