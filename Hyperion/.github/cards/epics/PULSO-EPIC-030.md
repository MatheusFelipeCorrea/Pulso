---
card_id: "PULSO-EPIC-030"
title: "Mercado"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [EPIC] Mercado

> **Contexto:** A lista do mercado que sabe o último preço, quanto o vale ainda cobre e onde sai mais barato.

**Refs:** RF-864 a RF-873 · módulo novo, nascido no protótipo aprovado em 30/12/2026

## 🎭 Telas e fluxos

| Rota | Tela |
|------|------|
| `/groceries` | Mercado |

## 🔗 Integrações

- Transações: fechar a compra vira despesa
- Vale Alimentação: quanto ainda cobre
- Casa: lista compartilhada
- Renda extra: preço dos ingredientes

## ⚠️ Regras

- A compra só é lançada quando a pessoa fecha
- Os preços vêm do que o próprio usuário pagou

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Mercado
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-284 — Lista e fechar a compra
- PULSO-FEAT-285 — Preços: o que subiu e onde é mais barato
- PULSO-FEAT-286 — Cardápio da semana
- PULSO-FEAT-287 — Lista da casa e uso sem internet

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
