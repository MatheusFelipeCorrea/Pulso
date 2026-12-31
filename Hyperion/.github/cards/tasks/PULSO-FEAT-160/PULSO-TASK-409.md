---
card_id: "PULSO-TASK-409"
title: "API: Recorrências"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-160"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Recorrências

> **Contexto:** Feature PULSO-FEAT-160 · Épico PULSO-EPIC-003 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transactionController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transactionSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O gerador cria pendentes; nenhum lançamento é confirmado pelo sistema
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder editar uma recorrência, aplicando a "só esta" ou "esta e as próximas" (RF-332)
- [ ] O sistema deve ter uma tela de recorrentes com próxima data, total por mês e opção de pausar (RF-333)
- [ ] Uma recorrência de valor variável deve agendar um valor estimado, corrigido na confirmação (RF-341)
- [ ] A recorrência mensal deve aceitar dia fixo ou enésimo dia útil, com escolha do que fazer quando a data cair em dia não útil (RF-342)
- [ ] O valor e a data de recebimento informados pelo usuário devem gerar a receita a confirmar (RF-343)
- [ ] Débito automático também espera confirmação
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
