---
card_id: "PULSO-TASK-431"
title: "API: Planejamento completo"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-171"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Planejamento completo

> **Contexto:** Feature PULSO-FEAT-171 · Épico PULSO-EPIC-005 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/moedaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/viagemController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/viagemRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Ligar a meta pela viagem, sem duplicar valores
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] A viagem deve passar por planejando, em andamento e concluída, com resumo final; concluídas não somam no total planejado (RF-375)
- [ ] O usuário deve poder informar data de volta e número de viajantes, com valores por pessoa e por dia (RF-377)
- [ ] O usuário deve poder criar uma meta a partir da viagem, acompanhando o valor total (RF-381)
- [ ] O usuário deve poder adicionar o preço da passagem, estimado ou encontrado, ao orçamento da viagem (RF-382)
- [ ] O usuário deve poder somar uma reserva para imprevistos ao total, definindo a porcentagem de cada viagem (RF-387)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
