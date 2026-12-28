---
card_id: "PULSO-TASK-300"
title: "API de exclusão de conta"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-126"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Cibersegurança"
---

# [TASK] API de exclusão de conta

> **Contexto:** Feature PULSO-FEAT-126 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- `DELETE /api/perfil` com reautenticação e rate limit
- Transação: transferir a administração dos grupos e só então excluir o usuário
- Remover foto e imagens armazenadas e revogar o acesso ao Google

## ✅ Critérios de Aceite

- Teste com grupo de vários membros: o grupo continua existindo
- Nenhum dado do usuário sobra nas tabelas
- Falha no meio não deixa a conta pela metade

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
