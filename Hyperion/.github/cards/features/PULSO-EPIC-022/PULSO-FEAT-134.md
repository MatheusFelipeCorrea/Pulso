---
card_id: "PULSO-FEAT-134"
title: "Importar fatura e registrar pelo assistente"
status: "Backlog"
type: "Feature"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-022"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Importar fatura e registrar pelo assistente

> **Contexto:** Épico PULSO-EPIC-022 · Fase 2 · RF-236 · RF-237

## 📝 Descrição

Como usuário, eu quero lançar compras sem digitar uma a uma.

## ✅ Critérios de aceite

- [ ] Importar PDF ou OFX da fatura, com prévia e sem duplicar
- [ ] Registrar pelo assistente, como "300 em 3x no Nubank"

## 🎨 Protótipo

- Importar extrato: `telas/Extrato.dc.html`
- Criar meta e o que se repete: `telas/AsCria.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-357 — API: Importar fatura e registrar pelo assistente
- PULSO-TASK-358 — Tela: Importar fatura e registrar pelo assistente
