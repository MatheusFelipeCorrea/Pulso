---
card_id: "PULSO-TASK-433"
title: "API: Durante a viagem"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-172"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Durante a viagem

> **Contexto:** Feature PULSO-FEAT-172 · Épico PULSO-EPIC-005 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/moedaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/viagemController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/viagemRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- IOF inicial de 3,5%, ajustável pelo usuário e revisto quando a regra mudar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder ligar gastos reais à viagem e comparar com o planejado (RF-378)
- [ ] O usuário deve poder lançar um gasto real na moeda local, convertido para reais (RF-379)
- [ ] A conversão deve mostrar o custo com IOF e taxas, com percentuais ajustáveis (RF-380)
- [ ] O usuário deve poder marcar itens já pagos e ver quanto falta pagar (RF-388)
- [ ] Durante a viagem, o sistema deve mostrar quanto ainda pode ser gasto por dia (RF-389)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
