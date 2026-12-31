---
card_id: "PULSO-TASK-641"
title: "Tela: Vender: produtos, vendas e fiado"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-292"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Vender: produtos, vendas e fiado

> **Contexto:** Feature PULSO-FEAT-292 · Épico PULSO-EPIC-032 · site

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

- Escolher entre comida, serviço, revenda e aula muda os produtos e os blocos
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder escolher como trabalha (comida, serviço, revenda ou aula), e a tela se adapta (RF-886)
- [ ] O usuário deve poder cadastrar o que vende, com preço, custo e tempo (RF-887)
- [ ] O usuário deve poder registrar uma venda paga ou fiado, com opção de desfazer (RF-888)
- [ ] O sistema deve mostrar quanto sobrou de verdade e quanto rende a hora, comparada à do trabalho (RF-889)
- [ ] O usuário deve poder definir uma meta do mês e ver quantas vendas faltam (RF-890)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-640 — API: Vender: produtos, vendas e fiado
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
