---
card_id: "PULSO-FEAT-238"
title: "Confiança na importação"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-002"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Confiança na importação

> **Contexto:** Épico PULSO-EPIC-002 · Importação de Dados · revisão de dez/2026 · RF-696, RF-701, RF-705 e RF-714

## ✅ Critérios de aceite

- [ ] Conciliar (RF-696)
- [ ] Histórico e desfazer (RF-701)
- [ ] Transferências e fatura (RF-705)
- [ ] Conferir o saldo (RF-714)
- [ ] Nada é gravado sem a confirmação do usuário

## 🎨 Protótipo

- Confere antes de entrar: `telas/ImCon.dc.html`
- Resumo e desfazer: `telas/ImFim.dc.html`
- Importações feitas: `telas/ImFei.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-562 — API: Confiança na importação
- PULSO-TASK-563 — Tela: Confiança na importação
