---
card_id: "PULSO-TASK-462"
title: "API: Uso sem esforço"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-187"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Uso sem esforço

> **Contexto:** Feature PULSO-FEAT-187 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Rotina gera uma sugestão de uso na sexta; quem trabalha em casa pode desligar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder informar a rotina de dias e passagens, para só confirmar o uso (RF-437)
- [ ] O usuário deve poder marcar folgas, feriados e dias de home office (RF-441)
- [ ] O usuário deve poder mudar a tarifa a partir de uma data, sem alterar o histórico (RF-446)
- [ ] O usuário deve poder registrar o uso do dia em um toque (RF-447)
- [ ] O usuário deve poder registrar uso de VT pelo chat, com confirmação (RF-448)
- [ ] O sistema deve avisar no dia da recarga e confirmar o valor recebido (RF-449)
- [ ] Confirmar o uso é opcional
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
