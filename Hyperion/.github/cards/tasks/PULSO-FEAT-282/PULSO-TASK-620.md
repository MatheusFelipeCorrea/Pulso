---
card_id: "PULSO-TASK-620"
title: "API: Proposta nova e se o trabalho acabar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-282"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Proposta nova e se o trabalho acabar

> **Contexto:** Feature PULSO-FEAT-282 · Épico PULSO-EPIC-029 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/workController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/workRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/workRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/workSchemas.js` (NOVO — CRIAR)

**O que fazer**

- As contas de rescisão são estimativas por tipo de saída
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder comparar o trabalho atual com uma proposta, somando benefícios e transporte (RF-859)
- [ ] O sistema deve estimar o que o usuário recebe se sair ou for demitido e por quanto tempo isso dura (RF-860)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
