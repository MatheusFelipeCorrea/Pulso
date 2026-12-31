---
card_id: "PULSO-TASK-591"
title: "Tela: Ajuda, telas vazias e busca"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-256"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajuda, telas vazias e busca

> **Contexto:** Feature PULSO-FEAT-256 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Sem internet, erro e vazio: `telas/Estados.dc.html`
- Carregando: `telas/Carregando.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`
- Pulso, dê play aqui: `telas/Pulso.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- A busca abre com Ctrl+K e fica no menu lateral
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Telas vazias (RF-814)
- [ ] Ajuda (RF-815)
- [ ] Busca geral (RF-819)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-590 — API: Ajuda, telas vazias e busca
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
