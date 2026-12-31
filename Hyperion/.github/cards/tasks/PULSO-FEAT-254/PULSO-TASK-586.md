---
card_id: "PULSO-TASK-586"
title: "API: Termos, consentimento e saúde do sistema"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-254"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Termos, consentimento e saúde do sistema

> **Contexto:** Feature PULSO-FEAT-254 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Termos de uso e consentimento antes de ler notificações; os alertas de falha não podem expor dados financeiros
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve apresentar os termos de uso e registrar o aceite (RF-811)
- [ ] A leitura de notificações só deve começar após consentimento explícito e explicado (RF-812)
- [ ] A equipe deve saber quando a API, os avisos agendados ou a leitura de notificações falharem, sem expor dados financeiros (RF-813)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
