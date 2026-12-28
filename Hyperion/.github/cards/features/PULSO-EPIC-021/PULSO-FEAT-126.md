---
card_id: "PULSO-FEAT-126"
title: "Zona de perigo: excluir conta e dados"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-021"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Banco de Dados"
  - "Cibersegurança"
---

# [FEATURE] Zona de perigo: excluir conta e dados

> **Contexto:** Épico PULSO-EPIC-021. RF-077. Hoje o banco apaga em cascata tudo que é do usuário, inclusive os grupos que ele criou, mesmo com outras pessoas dentro.

## 📝 Descrição

Como usuário, eu quero excluir minha conta e meus dados, sem prejudicar quem divide grupos comigo.

## ✅ Critérios de Aceite

- Modal que explica o que será apagado e pede confirmação (senha, ou digitar EXCLUIR em conta só com Google)
- Grupo com outros membros passa para o membro mais antigo antes da exclusão
- Imagens, sessões e tokens do Google são removidos
- A exclusão é definitiva e a tela avisa isso

## 🔗 Sub-issues

- PULSO-TASK-300 — API de exclusão de conta
- PULSO-TASK-301 — Modal de exclusão

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
