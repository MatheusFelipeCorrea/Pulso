---
card_id: "PULSO-FEAT-302"
title: "Cuidar: vencimentos, reserva e proteção"
status: "Backlog"
type: "Feature"
priority: "Medium"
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

# [FEATURE] Cuidar: vencimentos, reserva e proteção

> **Contexto:** Épico PULSO-EPIC-033 · nasceu no protótipo, aprovado em 30/12/2026 · RF-930 a RF-936

## ✅ Critérios de aceite

- [ ] O sistema deve listar vencimentos e rendimentos previstos e levá-los ao Calendário, se o usuário quiser (RF-930)
- [ ] O usuário deve poder decidir antes o que fazer quando um investimento vencer (RF-931)
- [ ] O sistema deve mostrar quantos meses a reserva dura (RF-932)
- [ ] O sistema deve avisar quando o total em um banco passar do limite do fundo garantidor (RF-933)
- [ ] O sistema deve mostrar quais contas o rendimento já paga (RF-934)
- [ ] O sistema deve ajudar o usuário a não vender no susto quando a bolsa cair (RF-935)
- [ ] O usuário deve poder criar aviso de preço (RF-936)

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Investimentos (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-660 — API: Cuidar: vencimentos, reserva e proteção
- PULSO-TASK-661 — Tela: Cuidar: vencimentos, reserva e proteção

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
