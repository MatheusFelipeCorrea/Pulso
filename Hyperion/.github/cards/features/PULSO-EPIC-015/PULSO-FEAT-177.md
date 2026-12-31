---
card_id: "PULSO-FEAT-177"
title: "Respostas com os dados certos"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Respostas com os dados certos

> **Contexto:** Épico PULSO-EPIC-015 · revisão de dez/2026 · RF-395 e RF-396

## ✅ Critérios de aceite

- [ ] Perguntas sobre qualquer período, categoria ou estabelecimento (RF-395)
- [ ] Respostas por regras respeitam o período (RF-396)
- [ ] A IA continua recebendo só dados do próprio usuário

## 🎨 Protótipo

- Pergunta de um período: `telas/AsPer.dc.html`
- Sem inteligência artificial: `telas/AsSem.dc.html`
- Assistente, um período (celular): `telas/CelAsPer.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-442 — API: Respostas com os dados certos
- PULSO-TASK-443 — Tela: Respostas com os dados certos
