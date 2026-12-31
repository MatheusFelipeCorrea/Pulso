---
card_id: "PULSO-TASK-621"
title: "Tela: Proposta nova e se o trabalho acabar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-282"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Proposta nova e se o trabalho acabar

> **Contexto:** Feature PULSO-FEAT-282 · Épico PULSO-EPIC-029 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Trabalho
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/WorkPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/work/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Um contra o outro, com a diferença no mês e no ano
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder comparar o trabalho atual com uma proposta, somando benefícios e transporte (RF-859)
- [ ] O sistema deve estimar o que o usuário recebe se sair ou for demitido e por quanto tempo isso dura (RF-860)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-620 — API: Proposta nova e se o trabalho acabar
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
