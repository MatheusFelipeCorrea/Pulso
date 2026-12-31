---
card_id: "PULSO-TASK-662"
title: "API: Histórico, foto do ano e jardim de alguém"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-303"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Histórico, foto do ano e jardim de alguém

> **Contexto:** Feature PULSO-FEAT-303 · Épico PULSO-EPIC-033 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/investmentController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/investmentRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/investmentRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/investmentSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O jardim de outra pessoa fica fora do total do usuário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar aportes, retiradas e rendimento mês a mês (RF-937)
- [ ] O sistema deve somar dividendos e aluguéis recebidos no ano (RF-938)
- [ ] O usuário deve poder gerar a foto do ano, com os valores escondidos se quiser (RF-939)
- [ ] O usuário deve poder manter um jardim para outra pessoa, fora do próprio total (RF-940)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
