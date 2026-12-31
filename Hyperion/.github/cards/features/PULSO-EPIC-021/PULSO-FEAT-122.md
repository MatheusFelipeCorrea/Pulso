---
card_id: "PULSO-FEAT-122"
title: "Segurança: alterar senha e sessões ativas"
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

# [FEATURE] Segurança: alterar senha e sessões ativas

> **Contexto:** Épico PULSO-EPIC-021. Card "Segurança" do perfil, com os modais "Alterar Senha" e "Sessões Ativas". RF-074.

## 📝 Descrição

Como usuário, eu quero trocar minha senha e ver onde minha conta está aberta, para me proteger.

## ✅ Critérios de Aceite

- Modal com senha atual, nova e confirmação, medidor de força e lista de requisitos
- A regra é a mesma do cadastro: 8+ caracteres com minúscula, maiúscula, número e especial, e diferente da atual
- Ao trocar, as outras sessões caem
- Lista de sessões com a atual destacada; encerrar uma ou todas as outras

## 🎨 Protótipo

- Segurança: `telas/SgCfg.dc.html`
- A janela da conta: `telas/Conta.dc.html`
- Definir senha: `telas/SgDef.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-290 — API de troca de senha
- PULSO-TASK-291 — API de sessões ativas
- PULSO-TASK-292 — Card Segurança e modais

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
