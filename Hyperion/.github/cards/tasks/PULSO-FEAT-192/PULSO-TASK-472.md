---
card_id: "PULSO-TASK-472"
title: "API: Períodos e filtros"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-192"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Períodos e filtros

> **Contexto:** Feature PULSO-FEAT-192 · Épico PULSO-EPIC-018 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/reportPeriodService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder escolher um período personalizado (RF-455)
- [ ] O usuário deve poder filtrar o relatório por recurso e categoria (RF-456)
- [ ] O usuário deve poder comparar dois períodos à sua escolha (RF-457)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
