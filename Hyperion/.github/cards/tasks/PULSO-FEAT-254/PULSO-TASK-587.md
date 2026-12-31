---
card_id: "PULSO-TASK-587"
title: "Tela: Termos, consentimento e saúde do sistema"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-254"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Termos, consentimento e saúde do sistema

> **Contexto:** Feature PULSO-FEAT-254 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Google, o aceite dos termos: `telas/EnGoogle.dc.html`
- Termos: `telas/Termos.dc.html`
- Termos (celular): `telas/CelTermos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Termos e aceite (RF-811)
- [ ] Consentimento da leitura (RF-812)
- [ ] Alertas de falha (RF-813)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-586 — API: Termos, consentimento e saúde do sistema
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
