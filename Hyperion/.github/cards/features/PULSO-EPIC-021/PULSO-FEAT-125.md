---
card_id: "PULSO-FEAT-125"
title: "Configurações: preferências e integrações"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-021"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Backend"
---

# [FEATURE] Configurações: preferências e integrações

> **Contexto:** Épico PULSO-EPIC-021. Tela /settings. Tema (RF-076) e liga/desliga da gamificação (RF-078) já existem e passam a ter um lugar único.

## 📝 Descrição

Como usuário, eu quero ajustar o Pulso do meu jeito em um lugar só.

## ✅ Critérios de Aceite

- Três blocos: "Benefícios e receitas", "Preferências" (tema e gamificação) e "Integrações" (Google Agenda)
- O interruptor da gamificação usa `PATCH /api/gamification/preferencias` e mantém a confirmação ao desligar
- Perfil e Configurações voltam aos menus

## 🎨 Protótipo

- Configurações: `telas/Configuracoes.dc.html`
- Ligar e desligar módulos: `telas/CaModulos.dc.html`
- Configurações (celular): `telas/CelConfiguracoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-298 — Tela /settings
- PULSO-TASK-299 — Voltar os menus e atualizar a documentação

## 📋 Resumo

### ✅ Concluído
- Escopo descrito

### ⏳ Pendente
- Implementação
