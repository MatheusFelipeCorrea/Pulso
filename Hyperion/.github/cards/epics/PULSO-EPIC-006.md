---
card_id: "PULSO-EPIC-006"
title: "Lembretes e Google Agenda"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:26.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Integração Externa"
  - "Regra de Negócio"
---


# [EPIC] Lembretes e Google Agenda

> **Contexto:** Lembretes financeiros com categorias (52), antecedência configurável, flag pago, recorrência mensal ou a cada N dias; calendário financeiro unificando transações e vencimentos; sync bidirecional com Google Calendar (calendário "Pulso"), tokens OAuth criptografados.

**Refs:** RF-054–058 · RF-058b · RN-094–100 · RN-169 · RF-412–432 · RF-121–125 · RF-616–643

> **Revisão dez/2026 (Calendário):** correções, dia útil, saldo previsto, tudo o que tem data num só lugar e fase 2.

> **Revisão dez/2026:** correções de repetição e avisos, e o lembrete com valor passa a ser uma conta agendada.

## 📏 Decisões

- Lembrete com valor é uma conta agendada (RF-330/331); sem valor, é só um aviso.
- O aviso é opcional em cada lembrete.

## 🎯 Objetivos

- CRUD de lembretes com título, valor opcional, data, hora, categoria e antecedência (RF-055, RF-058)
- OAuth Google Calendar separado do login (`GOOGLE_CALENDAR_CALLBACK_URL`) (RF-054)
- Sync opt-in: criar/atualizar eventos no calendário "Pulso" (RF-056, RN-096)
- Desconectar Google a qualquer momento; remover eventos ao desativar sync (RF-057)
- Import Google → Pulso: título e data ao abrir mês ou sync manual (RF-058b)
- Falha de sync na criação preserva lembrete com `sincronizado: false` (RN-097)
- Marcar como pago remove evento Google; não gera transação (RN-099)
- Recorrência mensal gera instâncias; `repetirCadaDias` avança vencimento (RN-098)
- Job diário de alertas `LEMBRETE_VENCIMENTO` por antecedência (RN-094, RN-095)
- Calendário financeiro: marcadores de transações + lembretes + recebimentos fixos (RN-100)
- Horário configurável `horaLembrete` no evento Google (RN-169)

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/calendar` | Calendário Financeiro | Grade mensal, painel do dia, próximos vencimentos |
| Banner | Google Agenda | Conectar/desconectar, status email |
| Modal | Lembrete | CRUD, categoria, recorrência, sync Google |
| Modal | Resync Google | Sincronizar pendentes (futuros/todos) |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Transações | Marcadores no calendário via `calendarService` |
| Notificações | `LEMBRETE_VENCIMENTO` via `reminderAlertService` |
| Divisão de Despesas | M2M `DivisaoParticipante` ↔ `Lembrete` (epic separado) |
| Cron | `reminderAlertJob`, `reminderRecurrenceJob` |
| Google APIs | `@googleapis/calendar`, `@googleapis/oauth2` |
| Segurança | `googleTokenCrypto` AES-256-GCM em repouso |

## 🎨 Protótipo

- Calendário: `telas/Calendario.dc.html`
- Calendário, com conta atrasada: `telas/ClTudo.dc.html`
- Só essa ou as próximas: `telas/ClEsc.dc.html`
- Nova conta ou lembrete: `telas/ClNova.dc.html`
- Abrir uma conta: `telas/ClOpc.dc.html`
- Os avisos: `telas/ClCfg.dc.html`
- Abrir uma atrasada: `telas/ClAtr.dc.html`
- Emails das contas: `telas/EmailsLemb.dc.html`
- Paguei atrasado, multa e juros: `telas/ClMul.dc.html`
- Débito automático, você confirma: `telas/ClDeb.dc.html`
- Achei uma parecida: `telas/ClPar.dc.html`
- Apagou no Google: `telas/ClGoo.dc.html`
- Contas fixas: `telas/CaFixas.dc.html`
- Anotar um gasto no dia: `telas/ClLa.dc.html`
- Feriado e dia sem gastar: `telas/ClFr.dc.html`
- Conta que não apareceu: `telas/ClHb.dc.html`
- O ano inteiro: `telas/ClAno.dc.html`
- E se eu mudar algo?: `telas/ClSe.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Lembrete com valor é conta agendada
- Nenhuma conta sai da lista sozinha

## 🔗 Sub-issues

- PULSO-FEAT-030
- PULSO-FEAT-031
- PULSO-FEAT-032
- PULSO-FEAT-033
- PULSO-FEAT-034
- PULSO-FEAT-035
- PULSO-FEAT-181
- PULSO-FEAT-182
- PULSO-FEAT-183
- PULSO-FEAT-184
- PULSO-FEAT-185
- PULSO-FEAT-222
- PULSO-FEAT-223
- PULSO-FEAT-224
- PULSO-FEAT-225
- PULSO-FEAT-226

## 📋 Resumo

### ✅ Concluído
- Escopo RF-054–058, RF-058b e RN-094–100 mapeado
- Hierarquia Epic → 6 Features → 12 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Implementar módulo completo backend + frontend + jobs
- Paginação no job de alertas — evolução futura (escala)
