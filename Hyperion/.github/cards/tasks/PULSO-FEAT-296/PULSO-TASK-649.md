---
card_id: "PULSO-TASK-649"
title: "Tela: Negócio: caixa, MEI, estoque e datas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-296"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Negócio: caixa, MEI, estoque e datas

> **Contexto:** Feature PULSO-FEAT-296 · Épico PULSO-EPIC-032 · site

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

- Campeões e encalhados pela hora, datas boas com o ano passado e o quanto falta para viver disso
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder separar o caixa do negócio do próprio dinheiro e se pagar (RF-906)
- [ ] O sistema deve acompanhar o total vendido no ano contra o limite do MEI (RF-907)
- [ ] O usuário deve poder ligar o lembrete do boleto do MEI, com valor informado (RF-908)
- [ ] O sistema deve mostrar o que rende mais e menos por hora (RF-909)
- [ ] O usuário deve poder controlar o estoque e mandar o que falta para a lista do Mercado (RF-910)
- [ ] O sistema deve lembrar de datas boas para vender, com as vendas do ano anterior (RF-911)
- [ ] O sistema deve comparar a renda extra com o pacote completo do trabalho (RF-912)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-648 — API: Negócio: caixa, MEI, estoque e datas
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
