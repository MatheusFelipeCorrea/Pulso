---
card_id: "PULSO-FEAT-288"
title: "Fechar o mês em cinco passos"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-031"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [FEATURE] Fechar o mês em cinco passos

> **Contexto:** Épico PULSO-EPIC-031 · nasceu no protótipo, aprovado em 30/12/2026 · RF-874 a RF-876

## ✅ Critérios de aceite

- [ ] O sistema deve guiar o fechamento do mês em passos: pendências, saldos, acertos, sobra e próximo mês (RF-874)
- [ ] O usuário deve poder parar o fechamento e continuar depois (RF-875)
- [ ] Ao fechar, o sistema deve mostrar um resumo do mês, com o que melhorou (RF-876)

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-632 — API: Fechar o mês em cinco passos
- PULSO-TASK-633 — Tela: Fechar o mês em cinco passos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
