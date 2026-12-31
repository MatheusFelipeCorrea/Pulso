---
card_id: "PULSO-TASK-647"
title: "Tela: Preço: receita, taxas e equipamento"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-295"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Preço: receita, taxas e equipamento

> **Contexto:** Feature PULSO-FEAT-295 · Épico PULSO-EPIC-032 · site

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

- A conta de quanto cobrar inclui o tempo da pessoa
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar a receita de um produto e calcular o custo por unidade (RF-902)
- [ ] O sistema deve sugerir o preço a partir de custo, tempo e folga (RF-903)
- [ ] O sistema deve mostrar quanto sobra em cada forma de receber, com taxas informadas pelo usuário (RF-904)
- [ ] O sistema deve calcular em quantas vendas um equipamento se paga (RF-905)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-646 — API: Preço: receita, taxas e equipamento
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
