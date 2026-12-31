---
card_id: "PULSO-TASK-576"
title: "Aplicativo: Aplicativo completo como o site"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-248"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Aplicativo completo como o site

> **Contexto:** Feature PULSO-FEAT-248 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] Onda 3: orçamento, cartão, metas, dívidas, calendário e importação
- [ ] Onda 4: divisão, grupos e casal
- [ ] Onda 5: veículos, planejamento de compra, relatórios, assistente, gamificação e perfil
- [ ] As telas do aplicativo seguem as versões de celular do protótipo
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
