---
card_id: "PULSO-EPIC-011"
title: "Divisão de Despesas"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:31.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Regra de Negócio"
  - "Notificações"
---


# [EPIC] Divisão de Despesas

> **Contexto:** Split bill standalone — despesa compartilhada com participantes por nome livre, rateio igual ou personalizado, “quem paga quem”, saldo consolidado e lembrete de cobrança no calendário.

**Refs:** RF-115–120 · RF-582–615 · RN-081–086 · RNF-016

> **Revisão dez/2026:** correções, divisão ligada às finanças, saldo por pessoa, cobrança, novas formas de dividir e fase 2. A limpeza após 180 dias deixa de valer (RF-588).

## 🎯 Objetivos

- Registrar despesa compartilhada com valor total e participantes (RF-115, RN-081)
- Calcular quanto cada um deve — igualitário ou personalizado (RF-116–117, RN-082–083)
- Organizador (“Você”) incluído automaticamente (RN-084)
- Marcar/desmarcar quem já pagou a parte (RF-118)
- Auto-quitar quando todos pagos; reabrir se desmarcar (RN-085)
- Saldo consolidado: me devem vs eu devo (RF-119)
- Lembrete de cobrança via módulo Lembretes, N:N com participantes (RF-120, RN-086)
- Rateio em centavos inteiros determinístico (RNF-016)
- Job limpa quitadas com +180 dias; excluir ATIVA remove lembretes órfãos

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/expense-split` | Divisão de Despesas | Criar/editar, pagar, lembrete, histórico paginado |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Lembretes | `criarLembreteCobranca` → `reminderService`; M2M `_DivisaoParticipanteToLembrete` |
| Google Agenda | Sync herdado do M07 (falha preserva `sincronizado: false`) |
| Grupos / RF-095 | Integração toggle viagem ↔ `/expense-split` — evolução futura |

## 🎨 Protótipo

- Dividir despesas: `telas/Divisao.dc.html`
- Dividir em partes: `telas/DvM.dc.html`
- Rachar rápido: `telas/DvN.dc.html`
- Pessoas e turmas: `telas/DvG.dc.html`
- Recebi, ou deixar pra lá: `telas/DvR.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`
- A página da pessoa: `telas/DvJu.dc.html`
- Acertar com uma pessoa: `telas/DvA.dc.html`
- Acertar com todo mundo: `telas/DvT.dc.html`
- Pagou a mais, vira crédito: `telas/DvX.dc.html`
- Cobrar com Pix: `telas/DvC.dc.html`
- Perdoar: `telas/DvP.dc.html`
- Por item, com serviço: `telas/DvI.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- O Pulso não processa pagamento nem confirma recebimento

## 🔗 Sub-issues

- PULSO-FEAT-058
- PULSO-FEAT-059
- PULSO-FEAT-060
- PULSO-FEAT-061
- PULSO-FEAT-062
- PULSO-FEAT-063
- PULSO-FEAT-216
- PULSO-FEAT-217
- PULSO-FEAT-218
- PULSO-FEAT-219
- PULSO-FEAT-220
- PULSO-FEAT-221
- PULSO-FEAT-273

## 📋 Resumo

### ✅ Concluído
- Escopo RF-115–120 e RN-081–086 mapeado
- Hierarquia Epic → 6 Features → 12 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-216 a 221
- Vincular toggle RF-095 (Grupos) a este módulo — evolução futura
