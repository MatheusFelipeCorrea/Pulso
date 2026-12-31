---
card_id: "PULSO-TASK-581"
title: "Tela: Renda, vales e datas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-251"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Renda, vales e datas

> **Contexto:** Feature PULSO-FEAT-251 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Entrevista, o que entra: `telas/EnCom1.dc.html`
- Configurações: `telas/Configuracoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Várias fontes (RF-786)
- [ ] Líquido ou média (RF-787)
- [ ] Renda em partes (RF-788)
- [ ] Dia útil e semanal (RF-789, RF-790)
- [ ] 13º, férias e PLR (RF-791)
- [ ] Vale separado ou dividido (RF-792, RF-793)
- [ ] Mudanças dali em diante (RF-794)
- [ ] Transporte e VT (RF-795)
- [ ] Remover o dia 5 e o perfil CLT automáticos
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-580 — API: Renda, vales e datas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
