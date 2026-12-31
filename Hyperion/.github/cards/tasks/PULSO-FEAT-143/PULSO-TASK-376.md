---
card_id: "PULSO-TASK-376"
title: "Tela: Espaço: criação, membros e saída"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-143"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Espaço: criação, membros e saída

> **Contexto:** Feature PULSO-FEAT-143 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Novo espaço, o tipo: `telas/CaCriar.dc.html`
- Novo espaço, o jeito de organizar: `telas/CaCriar2.dc.html`
- Novo espaço, as pessoas: `telas/CaCriar3.dc.html`
- Chamar alguém: `telas/CaChamar.dc.html`
- Sair da casa: `telas/CaSair.dc.html`
- Nenhum espaço: `telas/CaVazio.dc.html`
- Só você na casa: `telas/CaSo.dc.html`
- Quem não administra: `telas/CaMembro.dc.html`
- Pessoas: `telas/CaGente.dc.html`
- Novo espaço (celular): `telas/CelCaCriar.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/HouseholdPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/household/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/householdService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Criar um espaço de casal, família ou república — RF-174
- [ ] Saída do espaço, com histórico e pendências — RF-286
- [ ] Escolher e trocar o jeito de organizar — RF-287
- [ ] Tipos casal, família e república — RF-288
- [ ] Pessoa sem conta, vinculada depois — RF-289
- [ ] Download e exclusão de dados, preservando o histórico dos demais — RF-293
- [ ] Não existe um modo de casal separado para escolher o que a outra pessoa vê: a privacidade vale lançamento por lançamento
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-375 — API: Espaço: criação, membros e saída
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
