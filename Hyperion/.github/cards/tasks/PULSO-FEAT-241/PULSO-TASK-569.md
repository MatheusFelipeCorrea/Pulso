---
card_id: "PULSO-TASK-569"
title: "Tela: Importação fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-241"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Importação fase 2

> **Contexto:** Feature PULSO-FEAT-241 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Importar extrato: `telas/Extrato.dc.html`
- Resumo e desfazer: `telas/ImFim.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/importService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Histórico de outro app (RF-717)
- [ ] Lembrete mensal (RF-718)
- [ ] Compartilhar para o Pulso (RF-719)
- [ ] Guardar o arquivo (RF-720)
- [ ] Resumo pós-importação (RF-721)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-568 — API: Importação fase 2
- PULSO-TASK-325 — Categorias e importar extrato no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
