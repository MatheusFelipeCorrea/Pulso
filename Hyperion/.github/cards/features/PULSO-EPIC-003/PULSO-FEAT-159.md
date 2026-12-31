---
card_id: "PULSO-FEAT-159"
title: "Contas agendadas e saldo correto"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-003"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Contas agendadas e saldo correto

> **Contexto:** Épico PULSO-EPIC-003 · revisão de dez/2026 · RF-330 e RF-331

## ✅ Critérios de aceite

- [ ] Lançamento futuro fica pendente e fora dos saldos (RF-330)
- [ ] Recorrência que começa no futuro não entra no total acumulado (RF-330)
- [ ] Agendar conta ou receita e confirmar com "paguei" ou "recebi" (RF-331)
- [ ] Lançamentos futuros já gravados são convertidos para pendentes
- [ ] Lembrete com valor e conta agendada são a mesma coisa no sistema

## 🎨 Protótipo

- Transações: `telas/Transacoes.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`
- Com conta atrasada: `telas/TrAtras.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-407 — API: Contas agendadas e saldo correto
- PULSO-TASK-408 — Tela: Contas agendadas e saldo correto
