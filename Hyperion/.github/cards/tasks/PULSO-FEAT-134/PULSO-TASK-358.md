---
card_id: "PULSO-TASK-358"
title: "Tela: Importar fatura e registrar pelo assistente"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-134"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Importar fatura e registrar pelo assistente

> **Contexto:** Feature PULSO-FEAT-134 · Épico PULSO-EPIC-022 · site

## 🎨 Protótipo

- Importar extrato: `telas/Extrato.dc.html`
- Criar meta e o que se repete: `telas/AsCria.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CardsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/cards/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/cardService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Importar PDF ou OFX da fatura, com prévia e sem duplicar
- [ ] Registrar pelo assistente, como "300 em 3x no Nubank"
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-357 — API: Importar fatura e registrar pelo assistente
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
