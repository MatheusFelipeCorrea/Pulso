---
card_id: "PULSO-TASK-594"
title: "API: Cobrança estranha e adiantar parcelas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-269"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Cobrança estranha e adiantar parcelas

> **Contexto:** Feature PULSO-FEAT-269 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Marcar como suspeita a compra com mesmo valor e loja em poucos dias, sem apagar nada
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve avisar sobre cobrança repetida ou estranha no cartão, para o usuário confirmar se foi ele (RF-823)
- [ ] O sistema deve explicar como contestar a compra que o usuário não reconhece (RF-824)
- [ ] O usuário deve poder simular quanto economiza ao adiantar parcelas, com o desconto informado pelo banco (RF-825)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
