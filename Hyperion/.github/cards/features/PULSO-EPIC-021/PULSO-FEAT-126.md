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

> **Contexto:** Épico PULSO-EPIC-021. RF-077. Grupos com outras pessoas são passados adiante antes da exclusão.

## 📝 Descrição

Como usuário, eu quero excluir minha conta e meus dados, sem prejudicar quem divide grupos comigo.

## ✅ Critérios de Aceite

- Modal que explica o que será apagado e pede confirmação (senha, ou digitar EXCLUIR em conta só com Google)
- Grupo com outros membros passa para o membro mais antigo antes da exclusão
- Imagens, sessões e tokens do Google são removidos
- A exclusão é definitiva e a tela avisa isso

## 🎨 Protótipo

- A janela da conta: `telas/Conta.dc.html`
- Confirmar exclusão: `telas/Excluir.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-300 — API de exclusão de conta
- PULSO-TASK-301 — Modal de exclusão

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
