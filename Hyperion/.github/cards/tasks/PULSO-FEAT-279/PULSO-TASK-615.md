---
card_id: "PULSO-TASK-615"
title: "Tela: Quanto o trabalho paga e próximo pagamento"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-279"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Quanto o trabalho paga e próximo pagamento

> **Contexto:** Feature PULSO-FEAT-279 · Épico PULSO-EPIC-029 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Trabalho
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/WorkPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/work/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O pacote aparece em uma barra: dinheiro na conta, alimentação, refeição e transporte
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve somar salário e vales e mostrar o valor por hora trabalhada (RF-851)
- [ ] O sistema deve mostrar o próximo pagamento, com a data em dia útil (RF-852)
- [ ] O usuário deve poder alternar entre CLT, estágio e PJ ou freela, sem perder dados (RF-853)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-614 — API: Quanto o trabalho paga e próximo pagamento
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
