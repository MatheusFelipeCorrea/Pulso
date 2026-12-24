---
card_id: "PULSO-TASK-273"
title: "youtubeProvider, temas pelo perfil e trava de pedido explícito"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-110"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Integração Externa"
---

# [TASK] youtubeProvider, temas pelo perfil e trava de pedido explícito

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-110.

## 🛠️ Implementação

### `api/src/config/env.js` + `.env.example` (EXISTENTE — MODIFICAR)
- `YOUTUBE_API_KEY` (opcional; sem ela, só links de busca)

### `api/src/providers/youtubeProvider.js` (NOVO — CRIAR)
- `buscarVideos(tema, { limite })` → `[{ id, titulo, canal, miniatura, url }]` via `search.list` (`type=video`, `safeSearch=strict`, `relevanceLanguage=pt`, `regionCode=BR`), timeout de 5 s, cache em memória de 6 h por tema
- `linkDeBusca(tema)` → `https://www.youtube.com/results?search_query=...`

### `api/src/services/chatbot/educationService.js` (NOVO — CRIAR)
- `pediuConteudo(mensagem)`: trava determinística (vídeo, conteúdo, aprender, curso, indicação, material, estudar, educação financeira, canal...)
- `temasDoPerfil(contexto)`: maior categoria de gasto, orçamento estourado, metas, uso de VA/VR, saldo negativo
- `sugerir(contexto, temasDaIa)`: filtra temas proibidos, busca até 3 vídeos e devolve o fallback quando precisar

## ✅ Critérios de Aceite

- Testes do provider (sem chave → busca; erro/cota → busca; cache), da trava e do filtro de temas

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
