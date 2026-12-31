---
card_id: "PULSO-TASK-643"
title: "Tela: Cobrar, catálogo, combo e modo feira"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-293"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cobrar, catálogo, combo e modo feira

> **Contexto:** Feature PULSO-FEAT-293 · Épico PULSO-EPIC-032 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Renda extra (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/SideIncomePage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/side-income/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/sideIncomeService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Modo feira com botões grandes e troco; funciona sem internet e envia depois
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cobrar com uma mensagem pronta e Pix copia e cola (RF-891)
- [ ] O usuário deve poder publicar um catálogo com nome, cor e os itens escolhidos (RF-892)
- [ ] O usuário deve poder montar um combo e ver se o desconto ainda compensa (RF-893)
- [ ] O modo feira deve registrar vendas em poucos toques, calcular o troco e funcionar sem internet (RF-894)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-642 — API: Cobrar, catálogo, combo e modo feira
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
