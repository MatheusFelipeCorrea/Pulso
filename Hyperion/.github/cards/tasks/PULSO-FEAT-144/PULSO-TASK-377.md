---
card_id: "PULSO-TASK-377"
title: "API: Lançamentos da casa e privacidade"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-144"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Lançamentos da casa e privacidade

> **Contexto:** Feature PULSO-FEAT-144 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Consulta da casa devolve só o que foi marcado como da casa; o resto nem sai da API
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve distinguir despesas compartilhadas de despesas individuais dentro do espaço (RF-175)
- [ ] O sistema deve permitir marcar um lançamento como da casa, inclusive compra no cartão, sem lançar duas vezes (RF-281)
- [ ] O sistema deve permitir contestar um lançamento, com comentário, antes do acerto (RF-291)
- [ ] O sistema deve registrar quem criou, editou ou apagou cada item do espaço (RF-292)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
