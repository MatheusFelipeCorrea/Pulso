---
card_id: "PULSO-FEAT-121"
title: "Meu Perfil: identidade, dados pessoais e foto"
status: "Backlog"
type: "Feature"
priority: "Highest"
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
---

# [FEATURE] Meu Perfil: identidade, dados pessoais e foto

> **Contexto:** Épico PULSO-EPIC-021. Base da tela /profile, hoje em "em desenvolvimento" (o item saiu do menu na revisão de interface). RF-073 e RF-103.

## 📝 Descrição

Como usuário, eu quero ver e editar meus dados e minha foto, para o Pulso me reconhecer e se adaptar a mim.

## ✅ Critérios de Aceite

- Card de identidade com foto, nome, email, modo de uso, "Membro desde" e forma de acesso
- Editar nome, telefone (opcional) e modo de uso; email bloqueado
- Trocar e remover foto (JPG, PNG ou WEBP, até 2 MB)
- Card "Seu progresso" (streak, elo e conquistas), oculto com a gamificação desligada
- Nome e foto novos aparecem no menu e no topo sem recarregar

## 🎨 Protótipo

- Perfil: `telas/Perfil.dc.html`
- Escolher foto: `telas/Foto.dc.html`
- Perfil (celular): `telas/CelPerfil.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-287 — API de perfil (ler e editar)
- PULSO-TASK-288 — Upload e remoção da foto de perfil
- PULSO-TASK-289 — Tela /profile

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
