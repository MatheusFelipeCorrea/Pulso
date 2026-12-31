---
card_id: "PULSO-TASK-599"
title: "Tela: Rotina da casa, aluguel e consumo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-271"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Rotina da casa, aluguel e consumo

> **Contexto:** Feature PULSO-FEAT-271 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Casa: `telas/Casa.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/HouseholdPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/household/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/householdService.js` (NOVO — CRIAR)

**O que fazer**

- Abas Rotina e Resumo; o rodízio mostra de quem é a vez
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] A casa deve ter um rodízio de tarefas, com a vez de cada pessoa (RF-829)
- [ ] A casa deve ter uma lista de manutenções com data e lembrete (RF-830)
- [ ] A casa deve guardar o contrato de aluguel, com vencimento e estimativa de reajuste (RF-831)
- [ ] A casa deve mostrar o consumo de luz, água e gás mês a mês (RF-832)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-598 — API: Rotina da casa, aluguel e consumo
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
