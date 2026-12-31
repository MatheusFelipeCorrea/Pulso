---
card_id: "PULSO-TASK-468"
title: "API: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-190"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-190 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Agregações por comprador e por ano
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder salvar compradores e ver o histórico de cada um (RF-444)
- [ ] O sistema deve comparar quanto o VT cobre e quanto sai do bolso (RF-445)
- [ ] O sistema deve gerar um resumo anual de VT recebido, usado, vendido e perdido (RF-452)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
