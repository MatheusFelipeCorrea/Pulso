---
card_id: "PULSO-EPIC-031"
title: "Fechar o mês, E se? e Lixeira"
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

# [EPIC] Fechar o mês, E se? e Lixeira

> **Contexto:** O que amarra o sistema: fechar o mês em cinco passos, brincar com o futuro sem mexer em nada, ver tudo que é seu e recuperar o que apagou.

**Refs:** RF-874 a RF-885 · módulo novo, nascido no protótipo aprovado em 30/12/2026

## 🎭 Telas e fluxos

| Rota | Tela |
|------|------|
| `/close-month, /what-if e /trash` | Fechar o mês, E se? e Lixeira |

## 🔗 Integrações

- Todos os módulos com contas, metas e orçamento
- Previsão do Calendário

## ⚠️ Regras

- E se? nunca grava nada nas finanças
- Fechar o mês não apaga nem trava lançamentos
- O item apagado some de vez depois de 30 dias

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-288 — Fechar o mês em cinco passos
- PULSO-FEAT-289 — E se?
- PULSO-FEAT-290 — Tudo que é seu
- PULSO-FEAT-291 — Lixeira de 30 dias

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
