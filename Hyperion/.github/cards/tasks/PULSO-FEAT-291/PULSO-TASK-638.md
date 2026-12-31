---
card_id: "PULSO-TASK-638"
title: "API: Lixeira de 30 dias"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-291"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Lixeira de 30 dias

> **Contexto:** Feature PULSO-FEAT-291 · Épico PULSO-EPIC-031 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/trashService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/trashController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/trashRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/trashRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/trashSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Exclusão lógica com data nas entidades do usuário e job que apaga de vez depois de 30 dias
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O que o usuário apagar deve ficar 30 dias na lixeira antes de sumir (RF-882)
- [ ] O usuário deve poder trazer de volta um item, com os vínculos e o saldo de antes (RF-883)
- [ ] O usuário deve poder esvaziar a lixeira, com confirmação (RF-884)
- [ ] Itens na lixeira não devem contar em nenhum total (RF-885)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
