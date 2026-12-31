---
card_id: "PULSO-TASK-488"
title: "API: Gamificação fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-200"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Gamificação fase 2

> **Contexto:** Feature PULSO-FEAT-200 · Épico PULSO-EPIC-019 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/gamificationController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/gamificationSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O ranking entre amigos e os desafios nunca mostram valores
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve liberar recompensas visuais por elo (molduras, títulos e temas) (RF-486)
- [ ] O usuário deve poder participar de um ranking entre amigos ou grupo (RF-487)
- [ ] O sistema deve gerar uma retrospectiva do ano compartilhável, sem expor valores (RF-488)
- [ ] Perguntas erradas do quiz devem voltar dias depois, com a explicação (RF-489)
- [ ] O sistema deve oferecer trilhas de aprendizado por tema (RF-490)
- [ ] O sistema deve propor desafios sazonais (IPVA/IPTU, Black Friday, 13º) (RF-491)
- [ ] O usuário deve poder participar de desafios em casal ou grupo, sem expor valores (RF-492)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
