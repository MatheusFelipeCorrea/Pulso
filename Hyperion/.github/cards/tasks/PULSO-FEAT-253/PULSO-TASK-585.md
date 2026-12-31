---
card_id: "PULSO-TASK-585"
title: "Tela: Complete seu Pulso"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-253"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Complete seu Pulso

> **Contexto:** Feature PULSO-FEAT-253 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Complete seu Pulso, as contas: `telas/DbNovo.dc.html`
- Os 4 passos prontos: `telas/DbTopo.dc.html`
- Ligar e desligar módulos: `telas/CaModulos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Contas, cartões e dívidas (RF-796)
- [ ] Planos (RF-798)
- [ ] Início do mês (RF-799)
- [ ] Do seu jeito (RF-800 a RF-802)
- [ ] Passos do app (RF-803)
- [ ] Sumir ao concluir ou dispensar (RF-809)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-584 — API: Complete seu Pulso
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
