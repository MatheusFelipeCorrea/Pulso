---
card_id: "PULSO-EPIC-003"
title: "Gerenciamento de Transações"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:23.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Regra de Negócio"
---


# [EPIC] Gerenciamento de Transações

> **Contexto:** Núcleo financeiro do Pulso — registrar, listar, filtrar, editar e excluir receitas, despesas e transferências; vincular categorias/tags; recorrência automática; validação recurso×categoria (VA/VR/VT); sugestão de categoria por histórico.

**Refs:** RF-015–025 · RF-140 · RF-141 · RF-330–352

> **Revisão dez/2026:** o módulo original está entregue. Entram contas agendadas, edição de recorrência e melhorias de lançamento e organização.

## 🎯 Objetivos

- CRUD de transações (receita, despesa, transferência) com validações de domínio
- Categorias padrão + personalizadas com `grupoBeneficio` (VA/VR/VT)
- Tags livres M:N com criação inline no formulário
- Filtros por período, categoria, tipo, recurso; busca por descrição/tag
- Cards de resumo (receitas, despesas, saldo) sincronizados com filtros
- Recorrência RFC 5545 (semanal, quinzenal, mensal, anual) + job diário
- Transferências entre recursos sem contabilizar em totais de receita/despesa (RF-140)
- Sugestão automática de categoria ao digitar descrição (RF-141)
- Impedir despesa de alimentação com recurso VT (RF-025 via `grupoBeneficio`)
- Exclusão recorrente "esta e futuras" preservando histórico passado

## 📏 Decisões

- Lançamento futuro fica pendente e só mexe no saldo quando confirmado.
- Valor e data de recebimento são informados por cada usuário; o dia útil é uma opção, não um padrão fixo.

## ❓ Regras propostas, a confirmar

- Recorrência de valor fixo pode ser confirmada automaticamente, se o usuário marcar; a de valor variável e o salário sempre pedem confirmação.
- Dia útil considera fins de semana e feriados nacionais; feriados locais ficam de fora.

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/transactions` | Transações | Resumo, filtros, lista paginada agrupada por data |
| Modal | Nova/Editar | Toggle receita/despesa/transferência, recorrência, tags |
| Modal | Excluir | Simples ou recorrente (só esta / esta e futuras) |
| Modal | Categorias | CRUD categorias custom com preset benefício |
| Modal | Tags | CRUD tags com ícone e cor |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Categorias | Seed no cadastro; `categoryService`, `CategoryManageModal` |
| Tags | `tagService`, `TagManageModal`, `TransacaoTag` |
| Gamificação | `incrementarStreak`, `gamificationService.processarAposTransacao` |
| Notificações | `RECEITA_REGISTRADA`, `DESPESA_REGISTRADA`, `TRANSFERENCIA_REGISTRADA` |
| Insights | `insightService.tentarGerarInsightAposTransacao` |
| Dashboard | `calcularResumo` reutilizado em `dashboardService` |
| Importação | `categorySuggestionUtils` compartilhado com import |
| Cron | `recurringTransactions.js` — 00:05 diário |

## 🎨 Protótipo

- Transações: `telas/Transacoes.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`
- Com conta atrasada: `telas/TrAtras.dc.html`
- O que se repete: `telas/Repete.dc.html`
- Agendar e repetir: `telas/TrRepetir.dc.html`
- O que se repete: `telas/TrRepete.dc.html`
- Valor que muda: `telas/TrQuanto.dc.html`
- Só essa ou as próximas: `telas/TrSerie.dc.html`
- Lançou o salário à mão: `telas/TrSal.dc.html`
- Nova transação: `telas/Janela.dc.html`
- Parece repetido: `telas/TrDup.dc.html`
- Várias de uma vez: `telas/TrLote.dc.html`
- Categorias: `telas/Categorias.dc.html`
- Ajustar saldo: `telas/TrAjuste.dc.html`
- Me devolveram: `telas/TrDev.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- As tags saem do Pulso
- Não haverá foto de comprovante
- Lembrete com valor e conta agendada viram uma coisa só
- Nada é lançado sozinho, nem débito automático

## 🔗 Sub-issues

- PULSO-FEAT-012
- PULSO-FEAT-013
- PULSO-FEAT-014
- PULSO-FEAT-015
- PULSO-FEAT-016
- PULSO-FEAT-017
- PULSO-FEAT-159
- PULSO-FEAT-160
- PULSO-FEAT-161
- PULSO-FEAT-162
- PULSO-FEAT-163
- PULSO-FEAT-164

## 📋 Resumo

### ✅ Concluído
- Receitas, despesas, transferências, categorias, tags, recorrência, filtros, busca e sugestão de categoria

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- FEAT-159 e FEAT-160 primeiro, depois FEAT-161 a 163
- FEAT-164 na fase 2
