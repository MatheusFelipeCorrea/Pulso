---
card_id: "PULSO-TASK-624"
title: "API: Lista e fechar a compra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-284"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Lista e fechar a compra

> **Contexto:** Feature PULSO-FEAT-284 · Épico PULSO-EPIC-030 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/groceriesService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/groceriesController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/groceriesRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/groceriesRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/groceriesSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Itens com quantidade, último preço e situação; fechar cria a despesa no recurso escolhido
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar a lista do mercado com quantidade e último preço pago (RF-864)
- [ ] A lista deve mostrar quanto vai dar e quanto do Vale Alimentação ainda cobre (RF-865)
- [ ] Ao fechar a compra, o usuário deve confirmar o valor e o recurso, gerando a despesa (RF-866)
- [ ] O sistema deve sugerir o que costuma acabar, pelo intervalo entre as compras (RF-867)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
