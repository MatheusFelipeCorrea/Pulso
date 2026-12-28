---
card_id: "PULSO-TASK-290"
title: "API de troca de senha"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-122"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Cibersegurança"
  - "Banco de Dados"
---

# [TASK] API de troca de senha

> **Contexto:** Feature PULSO-FEAT-122 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- `POST /api/perfil/senha` com rate limit
- Migration aditiva: `Usuario.senhaAlteradaEm`
- Revogar os demais `TokenRenovacao` do usuário
- Email avisando que a senha mudou

## ✅ Critérios de Aceite

- Senha atual errada não altera nada
- Conta só com Google não troca senha (ver FEAT-123)
- Nenhuma senha aparece em log

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
