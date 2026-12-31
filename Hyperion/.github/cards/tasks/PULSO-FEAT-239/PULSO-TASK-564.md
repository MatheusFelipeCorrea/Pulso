---
card_id: "PULSO-TASK-564"
title: "API: Detalhe de cada lançamento"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-239"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Detalhe de cada lançamento

> **Contexto:** Feature PULSO-FEAT-239 · Épico PULSO-EPIC-002 · API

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

- [ ] O usuário deve poder anotar um lançamento sem alterar a descrição original do banco (RF-711)
- [ ] Cada lançamento importado deve mostrar o arquivo e a data da importação (RF-712)
- [ ] O horário e o destinatário presentes no arquivo devem ser guardados (RF-713)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
