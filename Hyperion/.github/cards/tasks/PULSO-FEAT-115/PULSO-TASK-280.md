---
card_id: "PULSO-TASK-280"
title: "API: leitura de cupom por visão com Gemini"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-115"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Inteligência Artificial"
  - "Cibersegurança"
---

# [TASK] API: leitura de cupom por visão com Gemini

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-115.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/services/ai/geminiClient.js` | MODIFICAR | Aceitar parte de imagem (`inlineData`) além de texto |
| `api/src/services/ai/aiProviderRouter.js` | MODIFICAR | Opção `imagem`: só provedores com visão (Gemini); sem chave → 503 |
| `api/src/services/chatbot/receiptService.js` | NOVO — CRIAR | Prompt de extração, validação Zod do resultado e montagem da prévia |
| `api/src/middlewares/uploadMiddleware.js` (ou equivalente existente) | REUTILIZAR | Multer em memória, campo `imagem`, 5 MB, jpeg/png/webp |
| `api/src/routes/chatbotRoutes.js` | MODIFICAR | `POST /api/chatbot/cupom` (rate limit 5/min) |

- Conferir o tipo pelos **bytes iniciais** (magic bytes), não só pelo `Content-Type`
- Resultado esperado da IA: `{ valor, data, estabelecimento, categoriaSugerida }`; valor ≤ 0, data futura distante ou campos ausentes viram "não consegui ler"
- A categoria final passa pelo `categorySuggestionService` do próprio usuário
- Nada da imagem em log; erros logam só o código

## ✅ Critérios de Aceite

- Testes com roteador mockado: foto válida, tipo falso (bytes de outro formato), arquivo grande, resposta inválida da IA, sem Gemini (503), injeção de prompt no texto do cupom

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
