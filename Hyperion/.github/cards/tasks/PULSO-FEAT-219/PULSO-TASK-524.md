---
card_id: "PULSO-TASK-524"
title: "API: Cobrança"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-219"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Cobrança

> **Contexto:** Feature PULSO-FEAT-219 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O Pix usa a chave que o usuário cadastrar; o Pulso não processa pagamento nem confirma recebimento
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve gerar uma mensagem de cobrança para copiar ou abrir no WhatsApp (RF-594)
- [ ] A cobrança deve poder incluir o Pix copia e cola com o valor preenchido (RF-595)
- [ ] O usuário deve poder perdoar um valor, que passa a contar como gasto dele (RF-601)
- [ ] A divisão deve aceitar vencimento combinado e mostrar o atraso (RF-603)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
