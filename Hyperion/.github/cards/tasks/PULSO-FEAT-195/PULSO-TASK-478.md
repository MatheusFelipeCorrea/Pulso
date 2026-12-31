---
card_id: "PULSO-TASK-478"
title: "API: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-195"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-195 · Épico PULSO-EPIC-018 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/reportPeriodService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Os códigos e limites do Imposto de Renda precisam ser conferidos na Receita antes de publicar
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve ter relatórios de cartão, veículo, viagem e casa (RF-462)
- [ ] O sistema deve gerar um resumo para o Imposto de Renda com gastos de saúde e educação (RF-463)
- [ ] O usuário deve poder salvar um conjunto de filtros (RF-464)
- [ ] O usuário deve poder escolher as partes incluídas no PDF (RF-470)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
