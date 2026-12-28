---
card_id: "PULSO-TASK-291"
title: "API de sessões ativas"
status: "Backlog"
type: "Task"
priority: "Medium"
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

# [TASK] API de sessões ativas

> **Contexto:** Feature PULSO-FEAT-122 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- Migration aditiva em `TokenRenovacao`: `userAgent`, `ip`, `ultimoUsoEm`
- `GET /api/perfil/sessoes`, `DELETE /api/perfil/sessoes/:id`, `DELETE /api/perfil/sessoes` (todas menos a atual)

## ✅ Critérios de Aceite

- IP sempre mascarado
- Ninguém encerra sessão de outra pessoa
- O acesso já emitido expira sozinho em poucos minutos; a tela não promete queda imediata

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
