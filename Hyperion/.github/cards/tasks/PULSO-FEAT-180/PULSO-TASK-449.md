---
card_id: "PULSO-TASK-449"
title: "Tela: Voz e personalidade"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-180"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Voz e personalidade

> **Contexto:** Feature PULSO-FEAT-180 · Épico PULSO-EPIC-015 · site

## 🎨 Protótipo

- Falando: `telas/AsVoz.dc.html`
- Conferindo o que falou: `telas/AsVoz2.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ChatbotPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/chatbotService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Lançamento por voz (RF-406)
- [ ] Jeito do assistente (RF-407)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-448 — API: Voz e personalidade
- PULSO-TASK-339 — Assistente no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
