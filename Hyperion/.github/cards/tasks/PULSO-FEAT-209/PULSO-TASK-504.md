---
card_id: "PULSO-TASK-504"
title: "API: Organização do grupo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-209"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Organização do grupo

> **Contexto:** Feature PULSO-FEAT-209 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Mensagens do chat com mais de 180 dias são apagadas pelo job
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O grupo deve ter um tipo (viagem, evento, vaquinha ou presente), mostrando só o que o tipo usa (RF-530)
- [ ] O grupo deve ter um histórico de atividades (RF-533)
- [ ] O admin deve poder arquivar o grupo sem apagar os dados (RF-534)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
