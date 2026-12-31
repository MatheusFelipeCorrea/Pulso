---
card_id: "PULSO-TASK-307"
title: "Escala de letra e de espaço"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-257"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Refatoração"
---

# [TASK] Escala de letra e de espaço

> **Contexto:** Feature PULSO-FEAT-257 · Épico PULSO-EPIC-028 · site

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/styles/globals.css` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/design-system/styles/` (EXISTENTE — MODIFICAR)

**O que fazer**

- Funnel Display nos números e títulos, Funnel Sans no resto, com as fontes servidas pelo próprio site
- O protótipo usa mais de 40 tamanhos de letra: reduzir para 10 degraus (13, 14, 15, 16, 18, 21, 26, 34, 46 e 58) e arredondar cada tela para o mais próximo
- Espaços em múltiplos de 4 e cantos em 12, 16, 22 e 28

## ✅ Critérios de Aceite

- [ ] Nenhum texto que informa abaixo de 13px
- [ ] Números usam algarismos alinhados
- [ ] Uma regra de lint ou teste barra tamanho fora da escala

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
