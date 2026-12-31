---
card_id: "PULSO-TASK-659"
title: "Tela: Planejar: comparar e simular"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-301"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejar: comparar e simular

> **Contexto:** Feature PULSO-FEAT-301 · Épico PULSO-EPIC-033 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Investimentos (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/InvestmentsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/investment/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Barras lado a lado e a resposta em uma frase
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve comparar CDB com LCI ou LCA depois do imposto (RF-923)
- [ ] O sistema deve calcular quanto guardar por mês para chegar a um valor (RF-924)
- [ ] O sistema deve simular o futuro com aportes e juros, avisando que não é promessa (RF-925)
- [ ] O sistema deve mostrar como teria rendido o mesmo dinheiro em cada lugar (RF-926)
- [ ] O usuário deve poder definir quanto quer em ações e ver o quanto falta (RF-927)
- [ ] O sistema deve comparar quitar uma dívida com investir (RF-928)
- [ ] O sistema deve mostrar em reais quanto o banco cobra de taxa (RF-929)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-658 — API: Planejar: comparar e simular
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
