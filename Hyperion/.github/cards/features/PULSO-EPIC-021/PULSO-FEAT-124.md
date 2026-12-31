---
card_id: "PULSO-FEAT-124"
title: "Modo de uso e receitas fixas"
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
---

# [FEATURE] Modo de uso e receitas fixas

> **Contexto:** Épico PULSO-EPIC-021. O banco já guarda `modoUso` (Estagiário, CLT, PJ e Pessoa física) e salário, VA, VR e VT com o dia de cada um, mas não há tela para alterar. RF-075, RF-103 e RF-104.

## 📝 Descrição

Como usuário, eu quero informar como trabalho e o que recebo, para ver só o que faz sentido para mim.

## ✅ Critérios de Aceite

- Modo escolhido no perfil, com frase explicando o que muda
- Receitas fixas editadas em Configurações
- Menu, dashboard e calendário se adaptam ao modo sem apagar dados

## 🎨 Protótipo

- Entrevista, o que entra: `telas/EnCom1.dc.html`
- Perfil: `telas/Perfil.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-295 — API de receitas fixas
- PULSO-TASK-296 — Adaptar a interface ao modo
- PULSO-TASK-297 — Seção de receitas fixas

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
