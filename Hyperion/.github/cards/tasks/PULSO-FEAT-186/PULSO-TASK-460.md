---
card_id: "PULSO-TASK-460"
title: "API: Ajustes de saldo e lançamentos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-186"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Ajustes de saldo e lançamentos

> **Contexto:** Feature PULSO-FEAT-186 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Um saldo só, calculado pelos movimentos
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Usos e vendas com data passada devem ser validados contra o saldo daquele mês (RF-433)
- [ ] A venda de VT e a receita que ela gera devem ficar ligadas, e apagar uma deve tratar a outra (RF-434)
- [ ] O usuário deve poder escolher se a sobra de VT acumula para o mês seguinte (RF-435)
- [ ] O usuário deve poder editar e excluir usos e vendas de VT (RF-436)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
