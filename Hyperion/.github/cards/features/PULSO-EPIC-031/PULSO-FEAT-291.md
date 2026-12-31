---
card_id: "PULSO-FEAT-291"
title: "Lixeira de 30 dias"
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

# [FEATURE] Lixeira de 30 dias

> **Contexto:** Épico PULSO-EPIC-031 · nasceu no protótipo, aprovado em 30/12/2026 · RF-882 a RF-885

## ✅ Critérios de aceite

- [ ] O que o usuário apagar deve ficar 30 dias na lixeira antes de sumir (RF-882)
- [ ] O usuário deve poder trazer de volta um item, com os vínculos e o saldo de antes (RF-883)
- [ ] O usuário deve poder esvaziar a lixeira, com confirmação (RF-884)
- [ ] Itens na lixeira não devem contar em nenhum total (RF-885)

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-638 — API: Lixeira de 30 dias
- PULSO-TASK-639 — Tela: Lixeira de 30 dias

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
