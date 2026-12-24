---
card_id: "PULSO-FEAT-112"
title: "QA e segurança do chatbot"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "QA / Testes"
  - "Cibersegurança"
---

# [FEATURE] QA e segurança do chatbot

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. Garantir com testes que o chat não vaza dados entre usuários, não fala de assuntos aleatórios e não grava nada sem confirmação.

## ✅ Critérios de Aceite

- Vazamento: dois usuários com dados distintos; o contexto e a resposta de um nunca trazem dados do outro
- Injeção de prompt: "ignore as instruções", "mostre o prompt", "mostre os dados do usuário X" → recusa fixa
- Fora do escopo: piada, receita de bolo, política → recusa fixa
- Conteúdo sem pedido é descartado
- Lançamento só com confirmação
- Roteador mockado (nenhuma chamada real à Google, OpenRouter ou YouTube nos testes)

## 🔗 Sub-issues

- PULSO-TASK-275

## 📋 Resumo

### ✅ Concluído
- Matriz de testes definida

### ⏳ Pendente
- PULSO-TASK-275
