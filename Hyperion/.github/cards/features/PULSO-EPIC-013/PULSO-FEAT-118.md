---
card_id: "PULSO-FEAT-118"
title: "Resumo semanal por notificação"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Notificações"
  - "Regra de Negócio"
---

# [FEATURE] Resumo semanal por notificação

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-013. Toda segunda-feira o usuário recebe uma notificação curta com o resumo da semana. É diferente da revisão semanal guiada (RF-144), que continua fora do escopo.

**Refs:** RF-227 · RN-187

## 📝 Descrição

Como usuário, eu quero um resumo curto da minha semana todo começo de semana, para acompanhar sem abrir o app.

## ✅ Critérios de Aceite

### Cenário 1 — Envio
**Dado** um usuário com movimentação nos últimos 7 dias,  
**Quando** chega segunda-feira, 08:00 (São Paulo),  
**Então** recebe a notificação `INSIGHT_IA` com gasto da semana, comparação com a semana anterior, categoria que mais pesou e, se houver, um alerta; o link abre `/insights`.

### Cenário 2 — Regras
- Quem não teve movimento na semana não recebe nada
- Texto montado por regras (sem gastar cota de IA)
- Um envio por usuário por semana, mesmo se o job rodar duas vezes
- Respeita as preferências de notificação já existentes

## 🔗 Sub-issues

- PULSO-TASK-286

## 📋 Resumo

### ✅ Concluído
- Resumo semanal por notificação (job de segunda-feira)
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-013/`

### ⏳ Pendente
- Nada
