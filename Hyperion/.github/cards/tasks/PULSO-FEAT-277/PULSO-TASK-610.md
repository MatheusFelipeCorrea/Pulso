---
card_id: "PULSO-TASK-610"
title: "API: Insights novos: seu dinheiro por outros ângulos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-277"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Insights novos: seu dinheiro por outros ângulos

> **Contexto:** Feature PULSO-FEAT-277 · Épico PULSO-EPIC-013 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/insightService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/insights/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/insightController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/insightSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada insight é uma função pura com teste, somando no sistema e nunca na IA
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Os insights devem mostrar o caminho do dinheiro, da renda até cada categoria (RF-841)
- [ ] Os insights devem mostrar quantos dias de trabalho cada categoria custou (RF-842)
- [ ] Os insights devem mostrar o gasto por dia da semana e os lugares em que mais se gasta (RF-843)
- [ ] Os insights devem mostrar por quanto tempo o dinheiro dura se a renda parar (RF-844)
- [ ] Os insights devem mostrar se os hábitos do usuário ficaram mais caros (RF-845)
- [ ] O usuário deve poder simular o futuro com mudanças de renda e gasto (RF-846)
- [ ] O usuário deve poder transformar um insight em desafio (RF-847)
- [ ] O usuário deve poder perguntar ao assistente a partir de um gráfico (RF-848)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
