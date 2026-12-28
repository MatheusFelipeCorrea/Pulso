---
card_id: "PULSO-FEAT-110"
title: "Conteúdos educativos do YouTube sob pedido"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Integração Externa"
  - "Inteligência Artificial"
---

# [FEATURE] Conteúdos educativos do YouTube sob pedido

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. O chat sugere vídeos do YouTube e materiais de educação financeira **personalizados pelos gastos e movimentações** do usuário, mas **só quando ele pede**. Substitui o bloco `educacao[]` que ficava no painel de Insights (PULSO-FEAT-073).

**Refs:** RF-215 · RN-179

## 📝 Descrição

Como usuário, eu quero pedir ao assistente "me indica vídeos para gastar menos com delivery" e receber vídeos reais sobre o meu problema, para aprender no meu ritmo.

## ✅ Critérios de Aceite

### Cenário 1 — Pedido explícito
**Dado** um usuário que gasta muito com Delivery,  
**Quando** pede "tem algum vídeo pra me ajudar a economizar?",  
**Então** o chat responde com até 3 vídeos (título, canal, miniatura, link) sobre temas escolhidos pelos gastos dele e explica em uma frase por que cada tema serve para ele.

### Cenário 2 — Sem pedido, sem conteúdo
**Dado** uma pergunta comum ("quanto gastei no mês?"),  
**Então** a resposta nunca traz vídeos nem links, mesmo que a IA tente.

### Cenário 3 — Sem chave ou cota do YouTube
**Então** o chat devolve links de busca do YouTube para os mesmos temas (nunca uma URL inventada).

### Cenário 4 — Segurança do conteúdo
- Busca com `safeSearch=strict`, idioma pt e região BR
- Temas proibidos: produto financeiro específico, ações, cripto, apostas e promessa de rentabilidade

## 🔗 Sub-issues

- PULSO-TASK-273

## 📋 Resumo

### ✅ Concluído
- Conteúdos educativos do YouTube só sob pedido, com fallback para link de busca
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
