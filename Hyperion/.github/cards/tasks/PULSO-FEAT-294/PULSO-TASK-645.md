---
card_id: "PULSO-TASK-645"
title: "Tela: Pedidos, clientes e proposta"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-294"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Pedidos, clientes e proposta

> **Contexto:** Feature PULSO-FEAT-294 · Épico PULSO-EPIC-032 · site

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

- Do "Pra fazer" ao "Entregue", com o que falta receber
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder anotar encomendas com data, sinal e quanto falta receber (RF-895)
- [ ] As encomendas devem poder aparecer no Calendário (RF-896)
- [ ] O sistema deve avaliar se um pedido com desconto vale a pena pelo valor da hora (RF-897)
- [ ] O sistema deve mostrar os clientes, quem sumiu e quem costuma atrasar, só para o usuário (RF-898)
- [ ] O usuário deve poder cadastrar clientes que pagam todo mês (RF-899)
- [ ] O usuário deve poder gerar uma proposta em PDF, com validade (RF-900)
- [ ] O usuário deve poder informar as horas livres da semana e ver se cabe mais um pedido (RF-901)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-644 — API: Pedidos, clientes e proposta
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
