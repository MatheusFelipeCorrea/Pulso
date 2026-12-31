---
card_id: "PULSO-TASK-588"
title: "API: O que mudou"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-255"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: O que mudou

> **Contexto:** Feature PULSO-FEAT-255 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Novidades em arquivo versionado com o código; o servidor guarda a última vista por pessoa
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Após uma nova versão com mudança perceptível, o usuário deve ver um aviso "O que mudou", que pode ser fechado (RF-816)
- [ ] A cada atualização publicada com novidades, o "O que mudou" deve aparecer uma vez para cada pessoa, em qualquer aparelho; não aparece para conta nova nem sobre o onboarding, e junta as atualizações ainda não vistas (RF-817)
- [ ] O usuário deve poder reabrir as novidades nas configurações (RF-818)
- [ ] Texto das novidades publicado junto da versão
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
