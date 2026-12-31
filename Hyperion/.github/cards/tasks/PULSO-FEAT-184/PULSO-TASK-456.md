---
card_id: "PULSO-TASK-456"
title: "API: Organizar e pagar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-184"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Organizar e pagar

> **Contexto:** Feature PULSO-FEAT-184 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder pular uma ocorrência ou editar a série a partir dela (RF-418)
- [ ] O sistema deve oferecer repetição semanal, anual e com data de término (RF-419)
- [ ] O usuário deve poder guardar o Pix copia e cola ou o código de barras e copiá-lo (RF-420)
- [ ] O sistema deve mostrar o total de contas do mês, quanto foi pago e quanto falta (RF-422)
- [ ] Faturas, dívidas, veículo e viagem devem criar seus lembretes automaticamente (RF-424)
- [ ] Ao pagar com atraso, o usuário deve poder informar multa e juros e ver o total no ano (RF-427)
- [ ] O sistema deve avisar quando uma conta vier com valor diferente do anterior (RF-428)
- [ ] O sistema deve oferecer modelos de contas comuns (RF-429)
- [ ] O usuário deve poder ver os vencimentos em lista (RF-430)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
