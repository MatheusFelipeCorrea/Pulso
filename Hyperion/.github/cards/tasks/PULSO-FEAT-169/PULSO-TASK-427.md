---
card_id: "PULSO-TASK-427"
title: "API: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-169"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-169 · Épico PULSO-EPIC-004 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/metaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/metaController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/metaRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/metaSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder registrar o rendimento do dinheiro guardado (RF-369)
- [ ] O usuário deve poder escolher uma imagem de capa para a meta (RF-370)
- [ ] O sistema deve sugerir guardar o troco do arredondamento dos gastos (RF-371)
- [ ] O sistema deve oferecer desafios de economia ligados à gamificação (RF-372)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
