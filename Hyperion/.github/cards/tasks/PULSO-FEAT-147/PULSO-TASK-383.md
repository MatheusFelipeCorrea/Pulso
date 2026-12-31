---
card_id: "PULSO-TASK-383"
title: "API: Acerto de contas e fechamento do mês"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-147"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Acerto de contas e fechamento do mês

> **Contexto:** Feature PULSO-FEAT-147 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O fechamento congela os lançamentos do mês e reduz os pagamentos ao mínimo de transferências
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve exibir o acerto de contas do espaço (quem deve a quem) e permitir marcar as quitações (RF-179)
- [ ] O sistema deve fechar o mês do espaço com um resumo e um único acerto (RF-284)
- [ ] O sistema deve permitir cadastrar a chave Pix para quem deve copiar no acerto e marcar como pago (RF-296)
- [ ] O Pulso gera o Pix, mas não processa pagamento nem confirma recebimento
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
