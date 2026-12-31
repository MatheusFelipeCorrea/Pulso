---
card_id: "PULSO-TASK-663"
title: "Tela: Histórico, foto do ano e jardim de alguém"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-303"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Histórico, foto do ano e jardim de alguém

> **Contexto:** Feature PULSO-FEAT-303 · Épico PULSO-EPIC-033 · site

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

- Janeiro e dezembro lado a lado, com opção de esconder os valores
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar aportes, retiradas e rendimento mês a mês (RF-937)
- [ ] O sistema deve somar dividendos e aluguéis recebidos no ano (RF-938)
- [ ] O usuário deve poder gerar a foto do ano, com os valores escondidos se quiser (RF-939)
- [ ] O usuário deve poder manter um jardim para outra pessoa, fora do próprio total (RF-940)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-662 — API: Histórico, foto do ano e jardim de alguém
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
