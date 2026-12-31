---
card_id: "PULSO-TASK-661"
title: "Tela: Cuidar: vencimentos, reserva e proteção"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-302"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Cuidar: vencimentos, reserva e proteção

> **Contexto:** Feature PULSO-FEAT-302 · Épico PULSO-EPIC-033 · site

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

- "Vence, e agora?" guarda a decisão e lembra no dia
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve listar vencimentos e rendimentos previstos e levá-los ao Calendário, se o usuário quiser (RF-930)
- [ ] O usuário deve poder decidir antes o que fazer quando um investimento vencer (RF-931)
- [ ] O sistema deve mostrar quantos meses a reserva dura (RF-932)
- [ ] O sistema deve avisar quando o total em um banco passar do limite do fundo garantidor (RF-933)
- [ ] O sistema deve mostrar quais contas o rendimento já paga (RF-934)
- [ ] O sistema deve ajudar o usuário a não vender no susto quando a bolsa cair (RF-935)
- [ ] O usuário deve poder criar aviso de preço (RF-936)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-660 — API: Cuidar: vencimentos, reserva e proteção
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
