---
card_id: "PULSO-TASK-439"
title: "API: Insights que explicam e avisam"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-175"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Insights que explicam e avisam

> **Contexto:** Feature PULSO-FEAT-175 · Épico PULSO-EPIC-013 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/insightService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/insights/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/insightController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/insightSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Guardar dispensa e voto por insight, sem recriar o mesmo no dia seguinte
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Cada insight deve permitir ver as transações que o geraram (RF-408)
- [ ] O usuário deve poder avaliar e dispensar um insight, que deixa de se repetir (RF-409)
- [ ] O sistema deve avisar na hora sobre gasto fora do padrão ou cobrança repetida (RF-410)
- [ ] O sistema deve gerar uma retrospectiva financeira do ano (RF-411)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
