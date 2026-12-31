---
card_id: "PULSO-TASK-435"
title: "API: Apoio e lembretes"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-173"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Apoio e lembretes

> **Contexto:** Feature PULSO-FEAT-173 · Épico PULSO-EPIC-005 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/moedaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/viagemController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/viagemRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Lembretes da viagem são contas ou lembretes comuns do Calendário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve oferecer checklist pronto de documentos, visto, vacina e seguro (RF-383)
- [ ] O usuário deve poder criar alerta para uma cotação desejada (RF-384)
- [ ] O usuário deve poder copiar uma viagem (RF-385)
- [ ] O sistema deve lembrar passaporte, visto e check-in (RF-390)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
