---
card_id: "PULSO-EPIC-029"
title: "Trabalho"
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

# [EPIC] Trabalho

> **Contexto:** Quanto o trabalho paga de verdade: salário, vales, férias, 13º, hora extra e proposta nova. Vale para CLT, estágio e quem trabalha por conta.

**Refs:** RF-851 a RF-863 · módulo novo, nascido no protótipo aprovado em 30/12/2026

## 🎭 Telas e fluxos

| Rota | Tela |
|------|------|
| `/work` | Trabalho |

## 🔗 Integrações

- Calendário: próximo pagamento e 13º
- Início: até o salário
- E se?: aumento e perda do emprego
- Renda extra: valor da hora

## ⚠️ Regras

- Férias, 13º, hora extra e descontos são estimativas e a tela diz isso
- As regras de CLT e estágio precisam ser conferidas antes de publicar
- Nada é lançado sem confirmação

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Trabalho
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-279 — Quanto o trabalho paga e próximo pagamento
- PULSO-FEAT-280 — Férias, 13º e salário ano a ano
- PULSO-FEAT-281 — Hora extra e valor da hora
- PULSO-FEAT-282 — Proposta nova e se o trabalho acabar
- PULSO-FEAT-283 — PJ e freela: clientes e imposto

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
