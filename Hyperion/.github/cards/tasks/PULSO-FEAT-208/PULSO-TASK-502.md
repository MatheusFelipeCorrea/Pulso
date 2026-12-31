---
card_id: "PULSO-TASK-502"
title: "API: Viagem antes, durante e depois"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-208"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Viagem antes, durante e depois

> **Contexto:** Feature PULSO-FEAT-208 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Trocar a viagem única por uma lista, mantendo os dados atuais
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O grupo deve permitir várias viagens, guardando o histórico sem apagar pretensões (RF-525)
- [ ] Ao vincular uma viagem pessoal, o usuário deve poder copiar também o orçamento (RF-526)
- [ ] Os membros devem poder lançar os gastos reais da viagem e compará-los com as pretensões (RF-535)
- [ ] O grupo deve ter um fechamento com planejado, gasto e saldo de cada membro (RF-536)
- [ ] A divisão deve permitir pesos diferentes por membro (RF-539)
- [ ] O membro deve poder participar apenas de parte dos itens ou dos dias (RF-540)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
