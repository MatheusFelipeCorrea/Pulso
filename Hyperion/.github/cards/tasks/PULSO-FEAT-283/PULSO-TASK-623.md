---
card_id: "PULSO-TASK-623"
title: "Tela: PJ e freela: clientes e imposto"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-283"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: PJ e freela: clientes e imposto

> **Contexto:** Feature PULSO-FEAT-283 · Épico PULSO-EPIC-029 · site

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

- Mostra quanto separar para imposto e um "salário de você mesmo"
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Quem trabalha por conta deve poder registrar clientes e o que cada um tem a pagar (RF-861)
- [ ] O sistema deve sugerir quanto separar para imposto, com percentual informado pelo usuário (RF-862)
- [ ] O sistema deve sugerir um valor fixo mensal para o usuário se pagar, a partir da média (RF-863)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-622 — API: PJ e freela: clientes e imposto
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
