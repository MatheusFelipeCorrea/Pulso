---
card_id: "PULSO-TASK-579"
title: "Tela: Entrevista do primeiro acesso"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-250"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Entrevista do primeiro acesso

> **Contexto:** Feature PULSO-FEAT-250 · Épico PULSO-EPIC-027 · site

## 🎨 Protótipo

- Primeiro acesso: `telas/Comecar.dc.html`
- Entrevista, o que entra: `telas/EnCom1.dc.html`
- Entrevista, esse é o seu mês: `telas/EnCom2.dc.html`
- Entrevista (celular): `telas/CelEnt.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/OnboardingPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/onboarding/` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Assistente em passos (RF-151, RF-779)
- [ ] Pular sem valores padrão (RF-780)
- [ ] Progresso e retomada (RF-781)
- [ ] Editar nas configurações (RF-782)
- [ ] Convite para quem já usa (RF-783)
- [ ] Nome, foto e tema (RF-784)
- [ ] Motivo de uso (RF-785)
- [ ] Resumo do mês (RF-810)
- [ ] Quem já usa não perde nenhuma configuração
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-578 — API: Entrevista do primeiro acesso
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
