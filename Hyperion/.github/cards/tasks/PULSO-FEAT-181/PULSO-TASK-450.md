---
card_id: "PULSO-TASK-450"
title: "API: Ajustes de repetição e avisos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-181"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Ajustes de repetição e avisos

> **Contexto:** Feature PULSO-FEAT-181 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Guardar exceções da série (apagada ou movida) para o job não recriar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Uma ocorrência apagada ou movida de um lembrete repetido não deve ser criada de novo (RF-412)
- [ ] Lembretes repetidos devem aparecer nos meses futuros (RF-413)
- [ ] Repetições nos dias 29 a 31 devem usar o último dia quando o mês for mais curto (RF-414)
- [ ] O aviso deve ser enviado mesmo que o dia exato da antecedência já tenha passado (RF-415)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
