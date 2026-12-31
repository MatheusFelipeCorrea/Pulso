---
card_id: "PULSO-TASK-583"
title: "Tela: Saldos e extrato no primeiro acesso"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-252"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Saldos e extrato no primeiro acesso

> **Contexto:** Feature PULSO-FEAT-252 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Importar extrato: `telas/Extrato.dc.html`
- O primeiro dia: `telas/EnCom3.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Digitar, importar ou os dois (RF-152, RF-154)
- [ ] Sugestões do extrato (RF-797)
- [ ] Sem somar duas vezes (RF-804, RF-805)
- [ ] Extrato antigo (RF-806)
- [ ] Renda já lançada (RF-807)
- [ ] Primeiro mês parcial (RF-808)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-582 — API: Saldos e extrato no primeiro acesso
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
