---
card_id: "PULSO-TASK-546"
title: "API: Cobrança e cartão emprestado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-230"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Cobrança e cartão emprestado

> **Contexto:** Feature PULSO-FEAT-230 · Épico PULSO-EPIC-012 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/debtService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/debtController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/debtRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/debtSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O histórico da pessoa é privado e nunca vai na mensagem de cobrança
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Dívidas a receber devem ter mensagem de cobrança pronta e Pix copia e cola (RF-651)
- [ ] O usuário deve poder registrar o cartão emprestado, gerando uma cobrança por parcela na fatura correspondente (RF-654)
- [ ] O usuário deve poder registrar a data prometida de pagamento sem alterar o prazo original (RF-655)
- [ ] Ao registrar um empréstimo, o sistema deve avisar se a pessoa tem valor em atraso (RF-659)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
