---
card_id: "PULSO-TASK-492"
title: "Tela: Conteúdo atualizado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-202"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Conteúdo atualizado

> **Contexto:** Feature PULSO-FEAT-202 · Épico PULSO-EPIC-007 · site

## 🎨 Protótipo

- Home: `telas/Home.dc.html`
- Home (celular): `telas/CelHome.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/Homepage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/homepage/` (EXISTENTE — MODIFICAR)

**O que fazer**

- Telas de exemplo só com dados fictícios
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Todos os módulos agrupados (RF-493)
- [ ] Telas reais (RF-500)
- [ ] Perguntas frequentes (RF-501)
- [ ] Como funciona (RF-502)
- [ ] Segurança (RF-503)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-320 — Homepage no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
