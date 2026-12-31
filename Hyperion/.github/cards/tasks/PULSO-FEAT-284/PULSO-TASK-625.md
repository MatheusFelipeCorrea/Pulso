---
card_id: "PULSO-TASK-625"
title: "Tela: Lista e fechar a compra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-284"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lista e fechar a compra

> **Contexto:** Feature PULSO-FEAT-284 · Épico PULSO-EPIC-030 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Mercado
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroceriesPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/groceries/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/groceriesService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A cesta mostra o total e quanto passa do vale enquanto a pessoa monta
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar a lista do mercado com quantidade e último preço pago (RF-864)
- [ ] A lista deve mostrar quanto vai dar e quanto do Vale Alimentação ainda cobre (RF-865)
- [ ] Ao fechar a compra, o usuário deve confirmar o valor e o recurso, gerando a despesa (RF-866)
- [ ] O sistema deve sugerir o que costuma acabar, pelo intervalo entre as compras (RF-867)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-624 — API: Lista e fechar a compra
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
