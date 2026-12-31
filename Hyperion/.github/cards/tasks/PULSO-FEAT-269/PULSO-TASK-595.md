---
card_id: "PULSO-TASK-595"
title: "Tela: Cobrança estranha e adiantar parcelas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-269"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cobrança estranha e adiantar parcelas

> **Contexto:** Feature PULSO-FEAT-269 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Cartões: `telas/Cartoes.dc.html`
- Planejamento: `telas/CtPlano.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- Faixa vermelha com "Fui eu, tá certo" e "Não fui eu"
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve avisar sobre cobrança repetida ou estranha no cartão, para o usuário confirmar se foi ele (RF-823)
- [ ] O sistema deve explicar como contestar a compra que o usuário não reconhece (RF-824)
- [ ] O usuário deve poder simular quanto economiza ao adiantar parcelas, com o desconto informado pelo banco (RF-825)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-594 — API: Cobrança estranha e adiantar parcelas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
