---
card_id: "PULSO-TASK-540"
title: "API: Ajustes de dívidas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-227"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes de dívidas

> **Contexto:** Feature PULSO-FEAT-227 · Épico PULSO-EPIC-012 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/debtService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/debtController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/debtRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/debtSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O prazo de devolução deve aceitar a própria data do empréstimo e não gerar erro quando pré-preenchido (RF-644)
- [ ] O sistema deve continuar avisando depois do vencimento, com aviso opcional (RF-646)
- [ ] O aviso de vencimento deve dizer quem deve a quem (RF-647)
- [ ] O pagamento não pode ter data anterior à do empréstimo (RF-649)
- [ ] Texto da tela de pagamento correto quando é o usuário que deve
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
