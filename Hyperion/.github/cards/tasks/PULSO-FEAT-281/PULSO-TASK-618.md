---
card_id: "PULSO-TASK-618"
title: "API: Hora extra e valor da hora"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-281"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Hora extra e valor da hora

> **Contexto:** Feature PULSO-FEAT-281 · Épico PULSO-EPIC-029 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/workController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/workRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/workRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/workSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A hora extra anotada vira uma receita a confirmar no próximo pagamento
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder anotar hora extra, com o percentual e o destino (dinheiro ou banco de horas) (RF-857)
- [ ] O sistema deve mostrar quanto vale a hora do usuário, contando o tempo no caminho (RF-858)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
