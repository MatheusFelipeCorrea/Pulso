---
card_id: "PULSO-TASK-288"
title: "Upload e remoção da foto de perfil"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-121"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Integração Externa"
---

# [TASK] Upload e remoção da foto de perfil

> **Contexto:** Feature PULSO-FEAT-121 · Épico PULSO-EPIC-021.

## 🛠️ Implementação

- `POST /api/perfil/foto` e `DELETE /api/perfil/foto`
- Reaproveitar o padrão de `grupoImageStorageService` (Vercel Blob em produção, pasta local no dev)
- Apagar a imagem anterior ao trocar

## ✅ Critérios de Aceite

- Recusa formato ou tamanho inválido com mensagem clara
- Foto vinda do Google continua valendo até o usuário trocar

## 📋 Resumo

### ✅ Concluído
- Nada

### ⏳ Pendente
- Tudo
