---
card_id: "PULSO-TASK-632"
title: "API: Fechar o mês em cinco passos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-288"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Fechar o mês em cinco passos

> **Contexto:** Feature PULSO-FEAT-288 · Épico PULSO-EPIC-031 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/monthClosingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/monthClosingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/monthClosingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/monthClosingRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/monthClosingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada passo usa o serviço do módulo de origem; o fechamento guarda só o resumo
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve guiar o fechamento do mês em passos: pendências, saldos, acertos, sobra e próximo mês (RF-874)
- [ ] O usuário deve poder parar o fechamento e continuar depois (RF-875)
- [ ] Ao fechar, o sistema deve mostrar um resumo do mês, com o que melhorou (RF-876)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
