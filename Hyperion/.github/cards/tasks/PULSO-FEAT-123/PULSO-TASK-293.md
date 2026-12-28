---
card_id: "PULSO-TASK-293"
title: "API de vínculo com Google"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-123"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Integração Externa"
  - "Cibersegurança"
---

# [TASK] API de vínculo com Google

> **Contexto:** Feature PULSO-FEAT-123 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- Fluxo OAuth de vínculo (separado do login), com `state` amarrado ao usuário
- `DELETE /api/perfil/google` e `POST /api/perfil/senha/definir`
- Revisar o uso de `provedorAuth`: a conta passa a poder ter as duas formas de entrada

## ✅ Critérios de Aceite

- Testes dos conflitos (email diferente, Google em outra conta)
- Verificação de email e redefinição de senha continuam funcionando

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
