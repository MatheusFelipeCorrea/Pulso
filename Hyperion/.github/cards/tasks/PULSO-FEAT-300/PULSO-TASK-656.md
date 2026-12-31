---
card_id: "PULSO-TASK-656"
title: "API: Importar da B3"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-300"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Importar da B3

> **Contexto:** Feature PULSO-FEAT-300 · Épico PULSO-EPIC-033 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/investmentController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/investmentRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/investmentRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/investmentSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Ler as planilhas de Posição e de Negociação que o usuário baixa da B3; a prévia é obrigatória
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder importar as planilhas da B3, com prévia e sem duplicar (RF-922)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
