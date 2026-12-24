---
card_id: "PULSO-TASK-275"
title: "Suites de segurança, guardrails e UI do chatbot"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-112"
due_date: null
board_sync_at: null
categories:
  - "QA / Testes"
  - "Cibersegurança"
---

# [TASK] Suites de segurança, guardrails e UI do chatbot

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-112.

## 🛠️ Implementação

### API — `api/tests/` (NOVO — CRIAR)

| Arquivo | Escopo |
|---------|--------|
| `unit/services/chatbot/chatContextService.test.js` | Isolamento por usuário, sem campos sensíveis |
| `unit/services/chatbot/chatbotService.test.js` | Recusa fixa, injeção, conteúdo só sob pedido, fallback |
| `unit/services/chatbot/quickAddParser.test.js` | Parser local |
| `unit/services/chatbot/quickAddService.test.js` | Prévia e confirmação |
| `unit/providers/youtubeProvider.test.js` | API, fallback e cache |
| `integration/chatbotRoutes.test.js` | Auth, validação, 429, conversas (CRUD, isolamento, 30 dias) |
| `unit/services/chatbot/chatActionService.test.js` | Aporte, lembrete, dívida, lote e desfazer |
| `unit/services/chatbot/purchaseSimulationService.test.js` | Contas e vereditos |
| `unit/services/chatbot/receiptService.test.js` | Cupom: validação, privacidade e injeção |

### Web — `web/tests/unit/` (NOVO — CRIAR)
- Página `/chatbot`, assistente flutuante, card de prévia, cards de vídeo e botão do Dashboard

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
