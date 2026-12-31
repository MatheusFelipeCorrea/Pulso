---
card_id: "PULSO-TASK-542"
title: "API: Dívidas no saldo e histórico"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-228"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Dívidas no saldo e histórico

> **Contexto:** Feature PULSO-FEAT-228 · Épico PULSO-EPIC-012 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/debtService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/debtController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/debtRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/debtSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Empréstimo e pagamento são transferências, fora de receita e despesa
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Empréstimos e pagamentos devem mexer no saldo sem contar como gasto ou renda, com a opção de apenas registrar (RF-645)
- [ ] Dívidas quitadas devem ficar no histórico até o usuário apagá-las (RF-648)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
