---
card_id: "PULSO-TASK-653"
title: "Tela: Taxas e preços por API gratuita"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-298"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Taxas e preços por API gratuita

> **Contexto:** Feature PULSO-FEAT-298 · Épico PULSO-EPIC-033 · site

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

- A tela diz de quando é o número e o que acontece se a fonte cair
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve buscar Selic, CDI e inflação no Banco Central e guardar a última leitura (RF-914)
- [ ] O sistema deve buscar os preços do Tesouro Direto e, se permitido, de ações e fundos (RF-915)
- [ ] Sem resposta da fonte, o sistema deve usar o último valor e avisar a data (RF-916)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-652 — API: Taxas e preços por API gratuita
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
