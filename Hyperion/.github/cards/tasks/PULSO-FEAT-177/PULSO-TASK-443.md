---
card_id: "PULSO-TASK-443"
title: "Tela: Respostas com os dados certos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-177"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Respostas com os dados certos

> **Contexto:** Feature PULSO-FEAT-177 · Épico PULSO-EPIC-015 · site

## 🎨 Protótipo

- Pergunta de um período: `telas/AsPer.dc.html`
- Sem inteligência artificial: `telas/AsSem.dc.html`
- Assistente, um período (celular): `telas/CelAsPer.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ChatbotPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/chatbotService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Sem IA, a tela avisa e continua respondendo por regras
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Perguntas sobre qualquer período, categoria ou estabelecimento (RF-395)
- [ ] Respostas por regras respeitam o período (RF-396)
- [ ] A IA continua recebendo só dados do próprio usuário
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-442 — API: Respostas com os dados certos
- PULSO-TASK-339 — Assistente no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
