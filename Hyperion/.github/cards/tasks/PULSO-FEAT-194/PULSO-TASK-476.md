---
card_id: "PULSO-TASK-476"
title: "API: Entender o relatório"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-194"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Entender o relatório

> **Contexto:** Feature PULSO-FEAT-194 · Épico PULSO-EPIC-018 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/reportPeriodService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A frase é montada por regra, sem IA
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O relatório deve começar com uma frase de resumo do que mais mudou (RF-465)
- [ ] O usuário deve poder clicar em um gráfico e ver os lançamentos (RF-466)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
