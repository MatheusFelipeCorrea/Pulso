---
card_id: "PULSO-TASK-568"
title: "API: Importação fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-241"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Importação fase 2

> **Contexto:** Feature PULSO-FEAT-241 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/importService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/importController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/parsers/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/importSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder trazer o histórico de outro aplicativo ou planilha (RF-717)
- [ ] O usuário deve poder ativar um lembrete mensal de importação (RF-718)
- [ ] O usuário deve poder compartilhar o arquivo do banco direto para o Pulso (RF-719)
- [ ] O arquivo original da importação deve poder ser guardado (RF-720)
- [ ] O sistema deve mostrar um resumo depois da importação (RF-721)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
