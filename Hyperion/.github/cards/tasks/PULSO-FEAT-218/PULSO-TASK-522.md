---
card_id: "PULSO-TASK-522"
title: "API: Pessoas e acertos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-218"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Pessoas e acertos

> **Contexto:** Feature PULSO-FEAT-218 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Pessoas em tabela única, usada por Divisão, Dívidas, Casa e Grupos
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder salvar pessoas sem conta e reutilizá-las nas divisões, grupos e casal (RF-590)
- [ ] O sistema deve mostrar o saldo consolidado por pessoa (RF-591)
- [ ] O usuário deve poder acertar de uma vez tudo o que há com uma pessoa (RF-592)
- [ ] O sistema deve aceitar pagamento parcial de uma parte (RF-593)
- [ ] O sistema deve compensar valores que duas pessoas devem uma à outra (RF-597)
- [ ] O sistema deve reunir em uma visão o que cada pessoa deve em divisões e dívidas pessoais (RF-602)
- [ ] O valor pago a mais deve ficar como crédito para as próximas divisões (RF-605)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
