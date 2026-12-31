---
card_id: "PULSO-TASK-466"
title: "API: Vendas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-189"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Vendas

> **Contexto:** Feature PULSO-FEAT-189 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O fiado vira uma cobrança em Dívidas
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve informar quanto pode ser vendido sem faltar para o uso previsto (RF-439)
- [ ] O usuário deve poder marcar uma venda como fiado e cobrar depois (RF-443)
- [ ] O sistema deve mostrar o desconto de cada venda e a média do usuário (RF-450)
- [ ] Aviso para CLT continua valendo
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
