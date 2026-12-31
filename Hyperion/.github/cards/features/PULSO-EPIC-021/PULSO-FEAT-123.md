---
card_id: "PULSO-FEAT-123"
title: "Conta Google: conectar e desconectar"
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
  - "Integração Externa"
  - "Cibersegurança"
---

# [FEATURE] Conta Google: conectar e desconectar

> **Contexto:** Épico PULSO-EPIC-021. Quem se cadastrou com email e senha conecta o Google pelo perfil.

## 📝 Descrição

Como usuário, eu quero conectar ou desconectar minha conta Google, para entrar do jeito que preferir.

## ✅ Critérios de Aceite

- Conectar Google a partir de uma sessão já autenticada
- Desconectar só com uma senha definida, para ninguém ficar sem acesso
- Conta criada pelo Google pode definir uma senha
- Um Google já ligado a outra conta é recusado

## 🎨 Protótipo

- Só com o Google: `telas/SgSoG.dc.html`
- A janela da conta: `telas/Conta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-293 — API de vínculo com Google
- PULSO-TASK-294 — Interface de conexão

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
