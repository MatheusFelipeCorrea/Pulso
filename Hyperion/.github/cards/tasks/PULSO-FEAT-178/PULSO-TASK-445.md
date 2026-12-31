---
card_id: "PULSO-TASK-445"
title: "Tela: Agir pelo chat"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-178"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Agir pelo chat

> **Contexto:** Feature PULSO-FEAT-178 · Épico PULSO-EPIC-015 · site

## 🎨 Protótipo

- Mudar e apagar: `telas/AsCor.dc.html`
- Criar meta e o que se repete: `telas/AsCria.dc.html`
- E se eu cortar?: `telas/AsCorte.dc.html`
- Assistente, mudar e apagar (celular): `telas/CelAsCor.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ChatbotPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/chatbotService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A prévia aparece como cartão dentro da conversa
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Corrigir e apagar com confirmação (RF-397)
- [ ] Criar orçamento, meta e recorrência (RF-400)
- [ ] Simular cortes (RF-401)
- [ ] Perguntas sugeridas (RF-402)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-444 — API: Agir pelo chat
- PULSO-TASK-339 — Assistente no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
