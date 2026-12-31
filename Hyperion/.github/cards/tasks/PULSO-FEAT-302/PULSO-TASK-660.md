---
card_id: "PULSO-TASK-660"
title: "API: Cuidar: vencimentos, reserva e proteção"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-302"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Cuidar: vencimentos, reserva e proteção

> **Contexto:** Feature PULSO-FEAT-302 · Épico PULSO-EPIC-033 · API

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

- Os eventos vão para o Calendário só se a pessoa ligar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve listar vencimentos e rendimentos previstos e levá-los ao Calendário, se o usuário quiser (RF-930)
- [ ] O usuário deve poder decidir antes o que fazer quando um investimento vencer (RF-931)
- [ ] O sistema deve mostrar quantos meses a reserva dura (RF-932)
- [ ] O sistema deve avisar quando o total em um banco passar do limite do fundo garantidor (RF-933)
- [ ] O sistema deve mostrar quais contas o rendimento já paga (RF-934)
- [ ] O sistema deve ajudar o usuário a não vender no susto quando a bolsa cair (RF-935)
- [ ] O usuário deve poder criar aviso de preço (RF-936)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
