---
card_id: "PULSO-FEAT-298"
title: "Taxas e preços por API gratuita"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-033"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [FEATURE] Taxas e preços por API gratuita

> **Contexto:** Épico PULSO-EPIC-033 · nasceu no protótipo, aprovado em 30/12/2026 · RF-914 a RF-916

## ✅ Critérios de aceite

- [ ] O sistema deve buscar Selic, CDI e inflação no Banco Central e guardar a última leitura (RF-914)
- [ ] O sistema deve buscar os preços do Tesouro Direto e, se permitido, de ações e fundos (RF-915)
- [ ] Sem resposta da fonte, o sistema deve usar o último valor e avisar a data (RF-916)

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Investimentos (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-652 — API: Taxas e preços por API gratuita
- PULSO-TASK-653 — Tela: Taxas e preços por API gratuita

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
