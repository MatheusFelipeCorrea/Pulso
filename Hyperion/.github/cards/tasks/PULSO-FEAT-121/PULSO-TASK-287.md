---
card_id: "PULSO-TASK-287"
title: "API de perfil (ler e editar)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-121"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API de perfil (ler e editar)

> **Contexto:** Feature PULSO-FEAT-121 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- `GET /api/perfil` e `PATCH /api/perfil` (nome, telefone, modoUso) com `authMiddleware` e schema Zod
- Migration aditiva: `Usuario.telefone` (opcional)
- O modo de uso é salvo em `ConfiguracaoUsuario.modoUso`

## ✅ Critérios de Aceite

- Só o próprio usuário lê e edita o perfil
- Nunca devolve hash de senha nem tokens
- Testes de rota e de serviço

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
