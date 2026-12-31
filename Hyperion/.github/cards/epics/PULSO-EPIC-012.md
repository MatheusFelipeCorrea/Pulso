---
card_id: "PULSO-EPIC-012"
title: "Dívidas Pessoais"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:32.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Regra de Negócio"
  - "Notificações"
---


# [EPIC] Dívidas Pessoais

> **Contexto:** Controle de empréstimos pessoais (me devem / eu devo) com pagamentos parciais, prazo, saldo consolidado, alertas de vencimento e histórico de quitadas — sem gerar transação automática.

**Refs:** RF-126–132 · RF-644–667 · RN-075–080

> **Revisão dez/2026:** correções, dívidas no saldo, acordos, cartão emprestado e fase 2. RN-079 (sem efeito no saldo) é substituída por RF-645, e a limpeza após 180 dias deixa de valer (RF-648).

## 🎯 Objetivos

- Registrar empréstimo feito (ME_DEVEM) ou recebido (EU_DEVO) com valor, pessoa e data (RF-126–127, RN-075)
- Definir prazo de devolução opcional (RF-128)
- Marcar como paga / quitar saldo restante; registrar data de quitação (RF-129, RN-076)
- Pagamentos parciais; excluir pagamento reabre se necessário (RF-NOVO-O1)
- Saldo consolidado: total me devem vs eu devo (RF-130, RN-080)
- Histórico de ativas e quitadas com tabs/filtros (RF-131)
- Alertar próximo do vencimento (7, 2 e 0 dias) — `DIVIDA_COBRANCA` (RF-132, RN-077)
- Badge “Vencida” quando prazo passou sem quitar (RN-078)
- Dívida NÃO gera transação automaticamente (RN-079)
- Limpeza automática de quitadas após 180 dias

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/debts` | Dívidas | Tabs Me devem / Eu devo / Quitadas; CRUD; pagar; quitar; reabrir |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Notificações | Tipo `DIVIDA_COBRANCA`; link `/debts` |
| Cron | `debtAlertJob` + `debtCleanupJob` |
| Transações | Sem vínculo automático (RN-079) |

## 🎨 Protótipo

- Dívidas: `telas/Dividas.dc.html`
- Dívida em partes: `telas/DdDet.dc.html`
- Emprestar, com aviso: `telas/DdNov.dc.html`
- Apagar uma quitada: `telas/DdApa.dc.html`
- Combinou outra data: `telas/DdDat.dc.html`
- Pagou de outro jeito: `telas/DdOut.dc.html`
- Emprestei o cartão: `telas/DdCar.dc.html`
- Cobrar com Pix: `telas/DvC.dc.html`
- Dívidas, banco: `telas/DdBan.dc.html`
- Nova dívida de banco: `telas/DdBn.dc.html`
- Coisas emprestadas: `telas/DdCoi.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- O histórico da pessoa é privado e nunca vai em mensagem de cobrança

## 🔗 Sub-issues

- PULSO-FEAT-064
- PULSO-FEAT-065
- PULSO-FEAT-066
- PULSO-FEAT-067
- PULSO-FEAT-068
- PULSO-FEAT-069
- PULSO-FEAT-227
- PULSO-FEAT-228
- PULSO-FEAT-229
- PULSO-FEAT-230
- PULSO-FEAT-231
- PULSO-FEAT-274

## 📋 Resumo

### ✅ Concluído
- Escopo RF-126–132 e RN-075–080 mapeado
- Hierarquia Epic → 6 Features → 12 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-227 a 231
