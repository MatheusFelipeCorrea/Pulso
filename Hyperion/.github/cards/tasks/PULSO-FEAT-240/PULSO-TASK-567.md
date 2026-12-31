---
card_id: "PULSO-TASK-567"
title: "Tela: Importar com menos trabalho"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-240"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Importar com menos trabalho

> **Contexto:** Feature PULSO-FEAT-240 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Importar extrato: `telas/Extrato.dc.html`
- Confere antes de entrar: `telas/ImCon.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/importService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Categoria em lote (RF-706)
- [ ] Formato por banco (RF-707)
- [ ] Vários arquivos (RF-708)
- [ ] Importar por Transações (RF-709)
- [ ] Sugerir recorrentes (RF-710)
- [ ] Período faltando (RF-715)
- [ ] Ignorar sempre (RF-716)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-566 — API: Importar com menos trabalho
- PULSO-TASK-325 — Categorias e importar extrato no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
