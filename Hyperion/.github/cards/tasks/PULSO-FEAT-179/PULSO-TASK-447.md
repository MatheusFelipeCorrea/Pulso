---
card_id: "PULSO-TASK-447"
title: "Tela: Assistente presente e personalizado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-179"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Assistente presente e personalizado

> **Contexto:** Feature PULSO-FEAT-179 · Épico PULSO-EPIC-015 · site

## 🎨 Protótipo

- O que eu lembro: `telas/AsLem.dc.html`
- Guardar um recado e valor estranho: `telas/AsMem.dc.html`
- A conversa do Pulsinho: `telas/Papo.dc.html`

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

- [ ] Conhece os módulos novos (RF-398)
- [ ] Gráficos e tabelas (RF-399)
- [ ] Abre em qualquer tela com contexto (RF-403)
- [ ] Preferências visíveis e apagáveis (RF-404)
- [ ] Explica termos (RF-405)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-446 — API: Assistente presente e personalizado
- PULSO-TASK-339 — Assistente no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
