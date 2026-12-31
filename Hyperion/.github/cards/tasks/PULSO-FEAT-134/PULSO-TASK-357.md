---
card_id: "PULSO-TASK-357"
title: "API: Importar fatura e registrar pelo assistente"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-134"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Importar fatura e registrar pelo assistente

> **Contexto:** Feature PULSO-FEAT-134 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Reaproveitar o importador com um leitor de fatura; a prévia é obrigatória antes de gravar
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Importar PDF ou OFX da fatura, com prévia e sem duplicar
- [ ] Registrar pelo assistente, como "300 em 3x no Nubank"
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
